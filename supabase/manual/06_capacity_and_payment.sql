-- TaskHub C01: free admission capacity and manually verified private payment.
-- Existing enrollments and historical decisions remain unchanged.
begin;
alter table public.applications add column payment_confirmed_at timestamptz;
alter table public.applications add constraint payment_confirmation_private_approved
 check(payment_confirmed_at is null or (programme='private' and status='approved'));

-- Only a non-identifying aggregate is exposed to signed-in applicants.
create function private.free_seats_remaining() returns integer
 language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Not authorized' using errcode='42501'; end if;
 return greatest(0,10-(select count(*)::integer from public.enrollments where programme='free' and cohort='C01' and active));
end;
$$;
revoke all on function private.free_seats_remaining() from public,anon,authenticated;
grant execute on function private.free_seats_remaining() to authenticated;
create function public.free_seats_remaining() returns integer language sql stable security invoker set search_path='' as $$
 select private.free_seats_remaining();
$$;
revoke all on function public.free_seats_remaining() from public,anon,authenticated;
grant execute on function public.free_seats_remaining() to authenticated;

-- The same transaction lock as admission approval prevents a stale capacity decision.
-- The applicant cannot set status or payment_confirmed_at (no column grant).
create function private.assign_application_status() returns trigger
 language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or auth.uid() is distinct from new.user_id then raise exception 'Not authorized' using errcode='42501'; end if;
 if new.programme='free' then
  perform pg_catalog.pg_advisory_xact_lock(4412027);
  if (select count(*) from public.enrollments where programme='free' and cohort='C01' and active)>=10 then
   new.status='waitlisted';
  else new.status='pending'; end if;
 else new.status='pending'; end if;
 new.payment_confirmed_at=null;
 return new;
end;
$$;
revoke all on function private.assign_application_status() from public,anon,authenticated;
create trigger application_capacity_status before insert on public.applications
 for each row execute function private.assign_application_status();
alter policy application_insert on public.applications
 with check(user_id=(select auth.uid()) and status in ('pending','waitlisted') and guardian_verified=false and reviewed_at is null and payment_confirmed_at is null);

-- Paid private enrollment is possible only through an explicit MFA instructor decision.
create function private.review_application_with_payment(p_id uuid,p_decision text,p_guardian_verified boolean,p_payment_confirmed boolean)
 returns void language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype;
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501'; end if;
 if p_decision not in ('approved','waitlisted','needs_info') or p_decision is null then raise exception 'Invalid decision'; end if;
 perform pg_catalog.pg_advisory_xact_lock(4412027);
 select * into a from public.applications where id=p_id for update;
 if not found or a.status='approved' then raise exception 'Application unavailable or already approved'; end if;
 if p_decision='approved' then
  if a.age_band='under18' and p_guardian_verified is distinct from true then raise exception 'Guardian consent must be verified'; end if;
  if a.programme='free' and (select count(*) from public.enrollments where programme='free' and cohort='C01' and active)>=10 then raise exception 'Cohort is full'; end if;
  if a.programme='private' and p_payment_confirmed is distinct from true then raise exception 'Payment must be confirmed'; end if;
  insert into public.enrollments(user_id,application_id,programme) values(a.user_id,a.id,a.programme);
 end if;
 update public.applications set status=p_decision,guardian_verified=(a.age_band='under18' and coalesce(p_guardian_verified,false)),reviewed_at=now(),
  payment_confirmed_at=case when p_decision='approved' and a.programme='private' then now() else null end
 where id=a.id;
 if p_decision='approved' and a.programme='private' then
  insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'application.payment_confirmed',a.id);
 end if;
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'application.'||p_decision,a.id);
end;
$$;
revoke all on function private.review_application_with_payment(uuid,text,boolean,boolean) from public,anon,authenticated;
grant execute on function private.review_application_with_payment(uuid,text,boolean,boolean) to authenticated;
create function public.review_application_with_payment(p_id uuid,p_decision text,p_guardian_verified boolean,p_payment_confirmed boolean)
 returns void language sql security invoker set search_path='' as $$
 select private.review_application_with_payment(p_id,p_decision,p_guardian_verified,p_payment_confirmed);
$$;
revoke all on function public.review_application_with_payment(uuid,text,boolean,boolean) from public,anon,authenticated;
grant execute on function public.review_application_with_payment(uuid,text,boolean,boolean) to authenticated;

-- Compatibility for old deployed clients: no ability to approve a private applicant.
create or replace function private.review_application(p_id uuid,p_decision text,p_guardian_verified boolean)
 returns void language sql security invoker set search_path='' as $$
 select private.review_application_with_payment(p_id,p_decision,p_guardian_verified,false);
$$;
commit;
