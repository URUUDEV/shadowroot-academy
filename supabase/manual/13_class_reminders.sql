begin;
-- Separate non-exposed schema: only this one server-secret RPC is callable by anon.
create schema reminders_private;
revoke all on schema reminders_private from public,anon,authenticated;
grant usage on schema reminders_private to anon;
create table reminders_private.config(id boolean primary key default true check(id),secret_hash bytea not null);
create table reminders_private.claimed_classes(class_id uuid primary key references public.live_classes(id) on delete cascade,claimed_at timestamptz not null default now());
alter table reminders_private.config enable row level security;
alter table reminders_private.claimed_classes enable row level security;
revoke all on reminders_private.config,reminders_private.claimed_classes from public,anon,authenticated;
create function reminders_private.claim_due(p_secret text) returns table(endpoint text,p256dh text,auth_key text)
language plpgsql security definer set search_path='' as $$
begin
 if p_secret is null or length(p_secret)>128 or not exists(select 1 from reminders_private.config where id and secret_hash=pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8'))) then raise exception 'Not authorized' using errcode='42501';end if;
 return query with newly_claimed as (
  insert into reminders_private.claimed_classes(class_id)
  select c.id from public.live_classes c where c.status='scheduled' and c.starts_at>now() and c.starts_at<=now()+interval '25 hours'
  on conflict do nothing returning class_id
 ), eligible as (
  select distinct e.user_id from newly_claimed n join public.live_classes c on c.id=n.class_id join public.enrollments e
  on e.active and e.cohort='C01' and (c.shared_orientation or (c.programme='free' and e.programme='free') or (c.programme='private' and e.programme='private' and c.learner_user_id=e.user_id))
 )
 select d.endpoint,d.p256dh,d.auth_key from private.push_devices d join eligible e on e.user_id=d.user_id where d.updated_at>now()-interval '60 days' order by d.updated_at desc limit 60;
end;$$;
revoke all on function reminders_private.claim_due(text) from public,anon,authenticated;
grant execute on function reminders_private.claim_due(text) to anon;
create function public.claim_due_class_reminders(p_secret text) returns table(endpoint text,p256dh text,auth_key text)
language sql security invoker set search_path='' as $$select * from reminders_private.claim_due(p_secret)$$;
revoke all on function public.claim_due_class_reminders(text) from public,anon,authenticated;
grant execute on function public.claim_due_class_reminders(text) to anon;
commit;
