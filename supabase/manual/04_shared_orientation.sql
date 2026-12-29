-- Launch-only shared audience. Ordinary free and private classes remain isolated.
alter table public.live_classes
 add column shared_orientation boolean not null default false;
alter table public.live_classes
 add constraint class_shared_orientation_scope check (
   not shared_orientation or (
     programme = 'free' and learner_user_id is null
     and starts_at >= '2026-12-30T22:00:00Z'::timestamptz
     and starts_at < '2026-12-31T22:00:00Z'::timestamptz
   )
 );
-- No INSERT or UPDATE column grant is added for shared_orientation.
-- Only the project owner can explicitly publish this special orientation.
create policy class_shared_orientation_read on public.live_classes
 for select to authenticated using (
   shared_orientation and status = 'scheduled' and exists (
     select 1 from public.enrollments e
     where e.user_id = (select auth.uid()) and e.active and e.cohort = 'C01'
   )
 );
create unique index live_classes_one_shared_orientation
 on public.live_classes (shared_orientation)
 where shared_orientation and status = 'scheduled';
