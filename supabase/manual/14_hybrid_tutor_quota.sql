begin;
-- The configuration is empty until the academy explicitly enables external AI.
-- The quota RPC is server-secret gated; no learner can reserve directly.
create table private.tutor_config(
 id boolean primary key default true check(id),
 secret_hash bytea not null check(octet_length(secret_hash)=32)
);
create table private.tutor_usage(
 user_id uuid not null references public.enrollments(user_id) on delete cascade,
 usage_date date not null,
 requests integer not null check(requests between 1 and 3),
 primary key(user_id,usage_date)
);
alter table private.tutor_config enable row level security;
alter table private.tutor_usage enable row level security;
revoke all on private.tutor_config,private.tutor_usage from public,anon,authenticated;
create function private.reserve_tutor_hint(p_step integer,p_secret text)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); today date:=(pg_catalog.timezone('Africa/Lusaka',pg_catalog.now()))::date; used integer; total bigint;
begin
 if uid is null or p_step is null or p_step not between 1 and 6 or p_secret is null or length(p_secret) not between 32 and 128 then
  raise exception 'Not authorized' using errcode='42501';
 end if;
 if not exists(select 1 from public.enrollments e join public.applications a on a.id=e.application_id and a.user_id=e.user_id where e.user_id=uid and e.active and a.age_band='adult' and a.status='approved') then
  raise exception 'Not authorized' using errcode='42501';
 end if;
 if exists(select 1 from generate_series(1,p_step-1) as s(step) where not exists(select 1 from public.learning_progress p where p.user_id=uid and p.step=s.step and p.completed)) then
  raise exception 'Mission locked' using errcode='42501';
 end if;
 -- The single matching config row serializes reservation across all workers.
 -- Empty or mismatched config fails closed before any counters change.
 perform 1 from private.tutor_config where id and secret_hash=pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8')) for update;
 if not found then raise exception 'Not authorized' using errcode='42501';end if;
 delete from private.tutor_usage where usage_date<today-30;
 select coalesce(sum(requests),0) into total from private.tutor_usage where usage_date=today;
 select coalesce(sum(requests),0)::integer into used from private.tutor_usage where usage_date=today and user_id=uid;
 if total>=30 or used>=3 then return false;end if;
 insert into private.tutor_usage(user_id,usage_date,requests) values(uid,today,1)
 on conflict(user_id,usage_date) do update set requests=private.tutor_usage.requests+1;
 return true;
end;
$$;
revoke all on function private.reserve_tutor_hint(integer,text) from public,anon,authenticated;
grant execute on function private.reserve_tutor_hint(integer,text) to authenticated;
create function public.reserve_tutor_hint(p_step integer,p_secret text)
returns boolean language sql security invoker set search_path='' as $$select private.reserve_tutor_hint(p_step,p_secret)$$;
revoke all on function public.reserve_tutor_hint(integer,text) from public,anon,authenticated;
grant execute on function public.reserve_tutor_hint(integer,text) to authenticated;
commit;
