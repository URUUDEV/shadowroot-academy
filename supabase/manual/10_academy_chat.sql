-- Text-only cohort room and isolated adult private mentorship conversations.
begin;
create table public.chat_messages(
 id uuid primary key default gen_random_uuid(),
 learner_user_id uuid references public.enrollments(user_id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete cascade,
 sender_label text not null check(length(sender_label) between 1 and 80),
 body text not null check(length(trim(body)) between 1 and 1500),
 created_at timestamptz not null default now(),
 hidden_at timestamptz
);
create index chat_messages_room_recent on public.chat_messages(learner_user_id,created_at desc,id desc);
create index chat_messages_sender_recent on public.chat_messages(sender_id,created_at desc);
create table public.chat_reports(
 id uuid primary key default gen_random_uuid(),
 message_id uuid not null references public.chat_messages(id) on delete cascade,
 reporter_id uuid not null references auth.users(id) on delete cascade,
 reason text not null check(reason in ('harassment','personal_info','unsafe','other')),
 created_at timestamptz not null default now(),
 resolved_at timestamptz,
 unique(message_id,reporter_id)
);
create index chat_reports_open on public.chat_reports(created_at desc) where resolved_at is null;
alter table public.chat_messages enable row level security;
alter table public.chat_reports enable row level security;
revoke all on public.chat_messages,public.chat_reports from public,anon,authenticated;
-- Never expose sender account IDs or reporter IDs through ordinary API reads.
grant select(id,learner_user_id,sender_label,body,created_at,hidden_at) on public.chat_messages to authenticated;
grant select(id,message_id,reason,created_at,resolved_at) on public.chat_reports to authenticated;
create function private.chat_room_allowed(p_learner uuid) returns boolean
language sql stable security invoker set search_path='' as $$
 select auth.uid() is not null and (
  (p_learner is null and ((select private.is_instructor()) or exists(
   select 1 from public.enrollments e join public.applications a on a.id=e.application_id
   where e.user_id=auth.uid() and e.active and e.cohort='C01' and e.programme='free'
   and a.status='approved' and (a.age_band='adult' or a.guardian_verified)
  ))) or
  (p_learner is not null and (p_learner=auth.uid() or (select private.is_instructor())) and exists(
   select 1 from public.enrollments e join public.applications a on a.id=e.application_id
   where e.user_id=p_learner and e.active and e.cohort='C01' and e.programme='private'
   and a.status='approved' and a.age_band='adult'
  ))
 );
$$;
revoke all on function private.chat_room_allowed(uuid) from public,anon,authenticated;
grant execute on function private.chat_room_allowed(uuid) to authenticated;
create policy chat_read on public.chat_messages for select to authenticated using(
 (select private.is_instructor()) or (hidden_at is null and private.chat_room_allowed(learner_user_id))
);
create policy chat_report_read on public.chat_reports for select to authenticated using((select private.is_instructor()));
create function private.send_chat_message(p_learner uuid,p_body text) returns uuid
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); label text; message_id uuid; clean text:=trim(p_body);
begin
 if uid is null or not private.chat_room_allowed(p_learner) then raise exception 'Chat not authorized' using errcode='42501'; end if;
 if clean is null or length(clean) not between 1 and 1500 or clean !~ '[^[:space:]]' then raise exception 'Invalid message';end if;
 -- Serialize sends per account to enforce a practical anti-spam limit.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,105));
 if (select count(*) from public.chat_messages where sender_id=uid and created_at>now()-interval '1 minute')>=8 then raise exception 'Message rate limit' using errcode='P0001';end if;
 if private.is_instructor() then label:='Instructor';else
  select learner_code into label from public.enrollments where user_id=uid and active;
 end if;
 if label is null then raise exception 'Chat not authorized' using errcode='42501';end if;
 insert into public.chat_messages(learner_user_id,sender_id,sender_label,body) values(p_learner,uid,label,clean) returning id into message_id;
 return message_id;
end;
$$;
create function private.report_chat_message(p_message uuid,p_reason text) returns void
language plpgsql security definer set search_path='' as $$
declare m public.chat_messages%rowtype;
begin
 if auth.uid() is null or p_reason is null or p_reason not in ('harassment','personal_info','unsafe','other') then raise exception 'Invalid report';end if;
 select * into m from public.chat_messages where id=p_message and hidden_at is null;
 if not found or m.sender_id=auth.uid() or not private.chat_room_allowed(m.learner_user_id) then raise exception 'Not authorized' using errcode='42501';end if;
 insert into public.chat_reports(message_id,reporter_id,reason) values(m.id,auth.uid(),p_reason) on conflict(message_id,reporter_id) do nothing;
end;
$$;
create function private.moderate_chat_message(p_message uuid,p_hide boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not private.is_instructor() or p_hide is null then raise exception 'Not authorized' using errcode='42501';end if;
 perform 1 from public.chat_messages where id=p_message for update;
 if not found then raise exception 'Message unavailable';end if;
 if p_hide then update public.chat_messages set hidden_at=coalesce(hidden_at,now()) where id=p_message;end if;
 update public.chat_reports set resolved_at=coalesce(resolved_at,now()) where message_id=p_message;
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),case when p_hide then 'chat.hidden' else 'chat.report_resolved' end,p_message);
end;
$$;
revoke all on function private.send_chat_message(uuid,text),private.report_chat_message(uuid,text),private.moderate_chat_message(uuid,boolean) from public,anon,authenticated;
grant execute on function private.send_chat_message(uuid,text),private.report_chat_message(uuid,text),private.moderate_chat_message(uuid,boolean) to authenticated;
create function public.send_chat_message(p_learner uuid,p_body text) returns uuid language sql security invoker set search_path='' as $$select private.send_chat_message(p_learner,p_body)$$;
create function public.report_chat_message(p_message uuid,p_reason text) returns void language sql security invoker set search_path='' as $$select private.report_chat_message(p_message,p_reason)$$;
create function public.moderate_chat_message(p_message uuid,p_hide boolean) returns void language sql security invoker set search_path='' as $$select private.moderate_chat_message(p_message,p_hide)$$;
revoke all on function public.send_chat_message(uuid,text),public.report_chat_message(uuid,text),public.moderate_chat_message(uuid,boolean) from public,anon,authenticated;
grant execute on function public.send_chat_message(uuid,text),public.report_chat_message(uuid,text),public.moderate_chat_message(uuid,boolean) to authenticated;
commit;
