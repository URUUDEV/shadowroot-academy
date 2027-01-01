begin;
create table public.academy_announcements(
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 audience text not null check(audience in ('all','free','private')),
 title text not null check(length(trim(title)) between 3 and 100),
 body text not null check(length(trim(body)) between 3 and 1500),
 created_at timestamptz not null default now()
);
alter table public.academy_announcements enable row level security;
revoke all on public.academy_announcements from public,anon,authenticated;
grant select(id,audience,title,body,created_at) on public.academy_announcements to authenticated;
create policy announcement_read on public.academy_announcements for select to authenticated using(
 (select private.is_instructor()) or exists(select 1 from public.enrollments e where e.user_id=(select auth.uid()) and e.active and e.cohort='C01' and (audience='all' or e.programme=audience))
);
create table private.push_devices(
 endpoint text primary key check(length(endpoint) between 20 and 2048),
 user_id uuid not null references auth.users(id) on delete cascade,
 p256dh text not null check(p256dh ~ '^[A-Za-z0-9_-]{87}$'),
 auth_key text not null check(auth_key ~ '^[A-Za-z0-9_-]{22}$'),
 updated_at timestamptz not null default now()
);
create index push_devices_user on private.push_devices(user_id);
create table private.push_config(id boolean primary key default true check(id),secret_hash bytea not null);
create table private.push_claims(event_id uuid primary key,claimed_at timestamptz not null default now());
alter table private.push_devices enable row level security;
alter table private.push_config enable row level security;
alter table private.push_claims enable row level security;
revoke all on private.push_devices,private.push_config,private.push_claims from public,anon,authenticated;
create function private.push_endpoint_allowed(p_endpoint text) returns boolean language sql immutable security invoker set search_path='' as $$
 select coalesce(length(p_endpoint) between 20 and 2048 and p_endpoint ~ '^https://(fcm[.]googleapis[.]com|updates[.]push[.]services[.]mozilla[.]com|web[.]push[.]apple[.]com|[a-z0-9-]+[.]notify[.]windows[.]com)/[^[:space:]]+$',false)
$$;
create function private.save_push_device(p_endpoint text,p_p256dh text,p_auth text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null or not (private.is_instructor() or exists(select 1 from public.enrollments e where e.user_id=uid and e.active and e.cohort='C01')) then raise exception 'Not authorized' using errcode='42501';end if;
 if not private.push_endpoint_allowed(p_endpoint) or p_p256dh is null or p_auth is null or p_p256dh !~ '^[A-Za-z0-9_-]{87}$' or p_auth !~ '^[A-Za-z0-9_-]{22}$' then raise exception 'Invalid push subscription';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,111));
 delete from private.push_devices where user_id=uid and updated_at<now()-interval '60 days';
 if not exists(select 1 from private.push_devices where endpoint=p_endpoint and user_id=uid) and (select count(*) from private.push_devices where user_id=uid)>=3 then raise exception 'Device limit reached';end if;
 insert into private.push_devices(endpoint,user_id,p256dh,auth_key) values(p_endpoint,uid,p_p256dh,p_auth)
 on conflict(endpoint) do update set p256dh=excluded.p256dh,auth_key=excluded.auth_key,updated_at=now() where push_devices.user_id=uid;
 if not found then raise exception 'Subscription belongs to another account';end if;
end;$$;
create function private.remove_push_device(p_endpoint text) returns void language sql security definer set search_path='' as $$
 delete from private.push_devices where user_id=auth.uid() and endpoint=p_endpoint
$$;
create function private.publish_academy_announcement(p_audience text,p_title text,p_body text) returns uuid language plpgsql security definer set search_path='' as $$
declare event uuid;
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501';end if;
 if p_audience not in ('all','free','private') or p_title is null or p_body is null then raise exception 'Invalid announcement';end if;
 insert into public.academy_announcements(author_id,audience,title,body) values(auth.uid(),p_audience,trim(p_title),trim(p_body)) returning id into event;
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'announcement.published',event);
 return event;
end;$$;
-- This RPC can only be used by the server holding a dedicated dispatch secret.
-- No service-role key is required. Return only recipients of a newly-created event.
create function private.claim_push_recipients(p_event uuid,p_kind text,p_secret text) returns table(endpoint text,p256dh text,auth_key text)
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); room uuid; target text; is_staff boolean;
begin
 if uid is null or p_secret is null or length(p_secret)>128 or not exists(select 1 from private.push_config c where c.id and c.secret_hash=pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8'))) then raise exception 'Not authorized' using errcode='42501';end if;
 is_staff:=private.is_instructor();
 if p_kind='announcement' then
  if not is_staff then raise exception 'Not authorized' using errcode='42501';end if;
  select a.audience into target from public.academy_announcements a where a.id=p_event and a.author_id=uid and a.created_at>now()-interval '5 minutes';
 elsif p_kind='chat' then
  select m.learner_user_id into room from public.chat_messages m where m.id=p_event and m.sender_id=uid and m.hidden_at is null and m.created_at>now()-interval '5 minutes';
 else raise exception 'Invalid event';end if;
 if not found then raise exception 'Event unavailable';end if;
 if p_kind='chat' and not private.chat_room_allowed(room) then raise exception 'Not authorized' using errcode='42501';end if;
 insert into private.push_claims(event_id) values(p_event) on conflict do nothing;
 if not found then return;end if;
 return query select d.endpoint,d.p256dh,d.auth_key from private.push_devices d
 where d.user_id<>uid and d.updated_at>now()-interval '60 days' and (
  (p_kind='announcement' and exists(select 1 from public.enrollments e where e.user_id=d.user_id and e.active and e.cohort='C01' and (target='all' or e.programme=target)))
  or (p_kind='chat' and (
   exists(select 1 from public.instructors i where i.user_id=d.user_id)
   or exists(select 1 from public.enrollments e join public.applications a on a.id=e.application_id where e.user_id=d.user_id and e.active and e.cohort='C01' and a.status='approved' and
     ((room is null and e.programme='free' and (a.age_band='adult' or a.guardian_verified)) or (room=e.user_id and e.programme='private' and a.age_band='adult')))
  ))
 ) order by d.updated_at desc limit 60;
end;$$;
revoke all on function private.push_endpoint_allowed(text),private.save_push_device(text,text,text),private.remove_push_device(text),private.publish_academy_announcement(text,text,text),private.claim_push_recipients(uuid,text,text) from public,anon,authenticated;
grant execute on function private.save_push_device(text,text,text),private.remove_push_device(text),private.publish_academy_announcement(text,text,text),private.claim_push_recipients(uuid,text,text) to authenticated;
create function public.save_push_device(p_endpoint text,p_p256dh text,p_auth text) returns void language sql security invoker set search_path='' as $$select private.save_push_device(p_endpoint,p_p256dh,p_auth)$$;
create function public.remove_push_device(p_endpoint text) returns void language sql security invoker set search_path='' as $$select private.remove_push_device(p_endpoint)$$;
create function public.publish_academy_announcement(p_audience text,p_title text,p_body text) returns uuid language sql security invoker set search_path='' as $$select private.publish_academy_announcement(p_audience,p_title,p_body)$$;
create function public.claim_push_recipients(p_event uuid,p_kind text,p_secret text) returns table(endpoint text,p256dh text,auth_key text) language sql security invoker set search_path='' as $$select * from private.claim_push_recipients(p_event,p_kind,p_secret)$$;
revoke all on function public.save_push_device(text,text,text),public.remove_push_device(text),public.publish_academy_announcement(text,text,text),public.claim_push_recipients(uuid,text,text) from public,anon,authenticated;
grant execute on function public.save_push_device(text,text,text),public.remove_push_device(text),public.publish_academy_announcement(text,text,text),public.claim_push_recipients(uuid,text,text) to authenticated;
commit;
