begin;
create table public.class_attendance(
 class_id uuid not null references public.live_classes(id) on delete cascade,
 user_id uuid not null references public.enrollments(user_id) on delete cascade,
 status text not null check(status in ('present','late','excused','absent')),
 recorded_by uuid not null references auth.users(id),
 updated_at timestamptz not null default now(),
 primary key(class_id,user_id)
);
create table public.learner_checklist(
 user_id uuid not null references public.enrollments(user_id) on delete cascade,
 item text not null check(item in ('profile','rules','device','meeting','practice')),
 completed boolean not null default true,
 updated_at timestamptz not null default now(),
 primary key(user_id,item)
);
create table public.daily_practice(
 user_id uuid not null references public.enrollments(user_id) on delete cascade,
 practice_date date not null,
 evidence text not null check(length(trim(evidence)) between 20 and 5000),
 updated_at timestamptz not null default now(),
 primary key(user_id,practice_date)
);
alter table public.class_attendance enable row level security;
alter table public.learner_checklist enable row level security;
alter table public.daily_practice enable row level security;
revoke all on public.class_attendance,public.learner_checklist,public.daily_practice from public,anon,authenticated;
grant select on public.class_attendance,public.learner_checklist,public.daily_practice to authenticated;
create policy attendance_read on public.class_attendance for select to authenticated using((select private.is_instructor()) or (user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=class_attendance.user_id and e.active)));
create policy checklist_read on public.learner_checklist for select to authenticated using((select private.is_instructor()) or (user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=learner_checklist.user_id and e.active)));
create policy practice_read on public.daily_practice for select to authenticated using((select private.is_instructor()) or (user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=daily_practice.user_id and e.active)));
create function private.record_attendance(p_class uuid,p_user uuid,p_status text) returns void language plpgsql security definer set search_path='' as $$
declare c public.live_classes%rowtype;
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501';end if;
 select * into c from public.live_classes where id=p_class and status='scheduled' and starts_at<=now()+interval '15 minutes' for update;
 if not found then raise exception 'Class not open for attendance';end if;
 if not exists(select 1 from public.enrollments e where e.user_id=p_user and e.active and e.cohort='C01' and e.created_at<=c.starts_at+c.duration*interval '1 minute' and (c.shared_orientation or (c.programme='free' and e.programme='free') or (c.programme='private' and e.programme='private' and c.learner_user_id=e.user_id))) then raise exception 'Learner not eligible' using errcode='42501';end if;
 insert into public.class_attendance(class_id,user_id,status,recorded_by) values(c.id,p_user,p_status,auth.uid())
 on conflict(class_id,user_id) do update set status=excluded.status,recorded_by=excluded.recorded_by,updated_at=now();
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'attendance.'||p_status,p_user);
end;$$;
create function private.set_checklist(p_item text,p_completed boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active) then raise exception 'Not authorized' using errcode='42501';end if;
 insert into public.learner_checklist(user_id,item,completed) values(auth.uid(),p_item,p_completed) on conflict(user_id,item) do update set completed=excluded.completed,updated_at=now();
end;$$;
create function private.save_daily_practice(p_evidence text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active) then raise exception 'Not authorized' using errcode='42501';end if;
 insert into public.daily_practice(user_id,practice_date,evidence) values(auth.uid(),timezone('Africa/Lusaka',now())::date,trim(p_evidence)) on conflict(user_id,practice_date) do update set evidence=excluded.evidence,updated_at=now();
end;$$;
revoke all on function private.record_attendance(uuid,uuid,text),private.set_checklist(text,boolean),private.save_daily_practice(text) from public,anon,authenticated;
grant execute on function private.record_attendance(uuid,uuid,text),private.set_checklist(text,boolean),private.save_daily_practice(text) to authenticated;
create function public.record_attendance(p_class uuid,p_user uuid,p_status text) returns void language sql security invoker set search_path='' as $$select private.record_attendance(p_class,p_user,p_status)$$;
create function public.set_checklist(p_item text,p_completed boolean) returns void language sql security invoker set search_path='' as $$select private.set_checklist(p_item,p_completed)$$;
create function public.save_daily_practice(p_evidence text) returns void language sql security invoker set search_path='' as $$select private.save_daily_practice(p_evidence)$$;
revoke all on function public.record_attendance(uuid,uuid,text),public.set_checklist(text,boolean),public.save_daily_practice(text) from public,anon,authenticated;
grant execute on function public.record_attendance(uuid,uuid,text),public.set_checklist(text,boolean),public.save_daily_practice(text) to authenticated;
commit;
