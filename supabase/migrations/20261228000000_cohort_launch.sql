-- Dedicated new TaskHub project only. Do not run in another project's database.
begin;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
create table public.instructors(user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
create table public.applications(
 id uuid primary key default gen_random_uuid(), user_id uuid not null unique references auth.users(id) on delete cascade,
 display_name text not null check(char_length(display_name) between 2 and 80),
 age_band text not null check(age_band in ('under18','adult')),
 programme text not null check(programme in ('free','private')),
 experience text not null check(experience in ('none','beginner','some')),
 goal text not null check(char_length(goal) between 10 and 1000),
 agreement_version text not null check(agreement_version='2026-12-28-v1'),
 status text not null default 'pending' check(status in ('pending','approved','waitlisted','needs_info')),
 guardian_verified boolean not null default false, submitted_at timestamptz not null default now(),
 reviewed_at timestamptz
);
create table public.enrollments(
 user_id uuid primary key references auth.users(id) on delete cascade,
 application_id uuid not null unique references public.applications(id),
 programme text not null check(programme in ('free','private')),
 cohort text not null default 'C01' check(cohort='C01'),
 learner_code text not null unique default ('SR-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
 active boolean not null default true, created_at timestamptz not null default now()
);
create table public.submissions(
 user_id uuid not null references public.enrollments(user_id) on delete cascade,
 lesson_key text not null check(lesson_key='week-1'), reflection text not null check(char_length(reflection) between 20 and 1500),
 code text not null check(char_length(code)<=25000), updated_at timestamptz not null default now(),
 primary key(user_id,lesson_key)
);
create table public.audit_events(
 id bigint generated always as identity primary key, actor_id uuid not null references auth.users(id),
 action text not null, subject_id uuid not null, created_at timestamptz not null default now()
);
alter table public.instructors enable row level security;
alter table public.applications enable row level security;
alter table public.enrollments enable row level security;
alter table public.submissions enable row level security;
alter table public.audit_events enable row level security;
-- Only a deliberate internal role lookup bypasses RLS; it is not exposed as an RPC.
create function private.is_instructor() returns boolean language sql stable security definer
set search_path='' as $$
 select auth.uid() is not null and (auth.jwt()->>'aal')='aal2'
 and exists(select 1 from public.instructors where user_id=auth.uid());
$$;
revoke all on function private.is_instructor() from public,anon;
grant execute on function private.is_instructor() to authenticated;
revoke all on public.instructors, public.applications, public.enrollments, public.submissions,public.audit_events from anon, authenticated, public;
grant select on public.instructors,public.applications,public.enrollments,public.submissions,public.audit_events to authenticated;
grant insert(user_id,display_name,age_band,programme,experience,goal,agreement_version) on public.applications to authenticated;
grant insert(user_id,lesson_key,reflection,code) on public.submissions to authenticated;
grant update(reflection,code) on public.submissions to authenticated;
create policy instructor_own_role on public.instructors for select to authenticated using(user_id=(select auth.uid()));
create policy application_read on public.applications for select to authenticated using(user_id=(select auth.uid()) or (select private.is_instructor()));
create policy application_insert on public.applications for insert to authenticated with check(user_id=(select auth.uid()) and status='pending' and guardian_verified=false and reviewed_at is null);
create policy enrollment_read on public.enrollments for select to authenticated using(user_id=(select auth.uid()) or (select private.is_instructor()));
create policy submission_read on public.submissions for select to authenticated using((user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active)) or (select private.is_instructor()));
create policy submission_insert on public.submissions for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active));
create policy submission_update on public.submissions for update to authenticated using(user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active)) with check(user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active));
create policy audit_read on public.audit_events for select to authenticated using((select private.is_instructor()));
-- Atomic, privileged admissions operation. Only an MFA-authenticated instructor can invoke it.
create function private.review_application(p_id uuid,p_decision text,p_guardian_verified boolean) returns void language plpgsql security definer set search_path='' as $$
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
  insert into public.enrollments(user_id,application_id,programme) values(a.user_id,a.id,a.programme);
 end if;
 update public.applications set status=p_decision,guardian_verified=(a.age_band='under18' and coalesce(p_guardian_verified,false)),reviewed_at=now() where id=a.id;
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'application.'||p_decision,a.id);
end;
$$;
revoke all on function private.review_application(uuid,text,boolean) from public,anon;
grant execute on function private.review_application(uuid,text,boolean) to authenticated;
create function public.review_application(p_id uuid,p_decision text,p_guardian_verified boolean) returns void language sql security invoker set search_path='' as $$
 select private.review_application(p_id,p_decision,p_guardian_verified);
$$;
revoke all on function public.review_application(uuid,text,boolean) from public,anon;
grant execute on function public.review_application(uuid,text,boolean) to authenticated;
-- Keep submissions' timestamps authoritative.
create function private.touch_submission() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
create trigger submission_timestamp before update on public.submissions for each row execute function private.touch_submission();
commit;
