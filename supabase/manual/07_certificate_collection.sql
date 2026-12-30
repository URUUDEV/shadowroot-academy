-- C01: instructor-reviewed awards, K100 collection, no official PDF before payment.
begin;
create table public.certificate_awards (
 user_id uuid primary key references public.enrollments(user_id) on delete cascade,
 award_name text not null check(char_length(award_name) between 2 and 80),
 fee_zmw integer not null default 100 check(fee_zmw=100),
 reviewed_at timestamptz not null default now(),
 reviewed_by uuid not null references auth.users(id),
 paid_at timestamptz,
 paid_by uuid references auth.users(id),
 serial text unique,
 check ((paid_at is null and paid_by is null and serial is null) or
        (paid_at is not null and paid_by is not null and serial is not null and paid_at>=reviewed_at))
);
alter table public.certificate_awards enable row level security;
revoke all on public.certificate_awards from public,anon,authenticated;
grant select on public.certificate_awards to authenticated;
create policy certificate_read on public.certificate_awards for select to authenticated using(
 (select private.is_instructor()) or
 (user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active))
);
-- Lock enrollment, matching the task submission functions, and re-evaluate every requirement.
create function private.review_certificate(p_user uuid,p_name text,p_confirm boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501'; end if;
 if p_confirm is distinct from true or p_name is null or char_length(trim(p_name)) not between 2 and 80 then raise exception 'Final review confirmation and valid name required'; end if;
 perform 1 from public.enrollments where user_id=p_user and active and cohort='C01' for update;
 if not found then raise exception 'Active enrollment required'; end if;
 if (select count(*) from public.learning_progress where user_id=p_user and completed)<>6
 or (select count(*) from public.course_attempts where user_id=p_user and completed)<>7
 then raise exception 'Complete all eight weeks before final review'; end if;
 insert into public.certificate_awards(user_id,award_name,reviewed_by) values(p_user,trim(p_name),auth.uid());
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'certificate.review_approved',p_user);
end; $$;
revoke all on function private.review_certificate(uuid,text,boolean) from public,anon,authenticated;
grant execute on function private.review_certificate(uuid,text,boolean) to authenticated;
create function public.review_certificate(p_user uuid,p_name text,p_confirm boolean)
returns void language sql security invoker set search_path='' as $$
 select private.review_certificate(p_user,p_name,p_confirm);
$$;
revoke all on function public.review_certificate(uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.review_certificate(uuid,text,boolean) to authenticated;
create function private.release_certificate(p_user uuid,p_confirm boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501'; end if;
 if p_confirm is distinct from true then raise exception 'Verify K100 payment first'; end if;
 perform 1 from public.enrollments where user_id=p_user and active and cohort='C01' for update;
 if not found then raise exception 'Active enrollment required'; end if;
 if (select count(*) from public.learning_progress where user_id=p_user and completed)<>6
 or (select count(*) from public.course_attempts where user_id=p_user and completed)<>7
 then raise exception 'Completion requirements not met'; end if;
 update public.certificate_awards set paid_at=now(),paid_by=auth.uid(),
 serial='SR-C01-'||upper(replace(gen_random_uuid()::text,'-','')) where user_id=p_user and paid_at is null;
 if not found then raise exception 'Award not reviewed or already released'; end if;
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'certificate.payment_confirmed_and_released',p_user);
end; $$;
revoke all on function private.release_certificate(uuid,boolean) from public,anon,authenticated;
grant execute on function private.release_certificate(uuid,boolean) to authenticated;
create function public.release_certificate(p_user uuid,p_confirm boolean)
returns void language sql security invoker set search_path='' as $$
 select private.release_certificate(p_user,p_confirm);
$$;
revoke all on function public.release_certificate(uuid,boolean) from public,anon,authenticated;
grant execute on function public.release_certificate(uuid,boolean) to authenticated;
commit;
