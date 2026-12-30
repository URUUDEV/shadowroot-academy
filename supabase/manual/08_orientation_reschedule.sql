-- Cohort 01 reschedule: shared launch orientation is now Friday 1 January 2027.
begin;
alter table public.live_classes drop constraint class_shared_orientation_scope;
alter table public.live_classes add constraint class_shared_orientation_scope check (
 not shared_orientation or (
  programme='free' and learner_user_id is null and starts_at>='2026-12-31T22:00:00Z'::timestamptz
  and starts_at<'2027-01-01T22:00:00Z'::timestamptz
 )
) not valid;
update public.live_classes set starts_at='2027-01-01T17:00:00Z'
 where status='scheduled' and shared_orientation and starts_at='2026-12-31T17:00:00Z'::timestamptz;
alter table public.live_classes validate constraint class_shared_orientation_scope;
commit;
