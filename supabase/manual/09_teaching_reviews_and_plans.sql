begin;
create table public.week_one_reviews(
 user_id uuid primary key references public.enrollments(user_id) on delete cascade,
 functionality int not null check(functionality between 0 and 35),
 understanding int not null check(understanding between 0 and 25),
 security int not null check(security between 0 and 20),
 independence int not null check(independence between 0 and 15),
 documentation int not null check(documentation between 0 and 5),
 safety_ok boolean not null,
 feedback text not null check(length(trim(feedback)) between 10 and 2000),
 score int generated always as (functionality+understanding+security+independence+documentation) stored,
 mastered boolean generated always as (functionality+understanding+security+independence+documentation>=75 and safety_ok) stored,
 updated_at timestamptz not null default now()
);
create table public.private_learning_plans(
 user_id uuid primary key references public.enrollments(user_id) on delete cascade,
 goal text not null check(length(trim(goal)) between 3 and 1000),
 focus text not null check(length(trim(focus)) between 3 and 1000),
 assignment text not null check(length(trim(assignment)) between 3 and 2000),
 success_criteria text not null check(length(trim(success_criteria)) between 3 and 1000),
 updated_at timestamptz not null default now()
);
alter table public.week_one_reviews enable row level security;
alter table public.private_learning_plans enable row level security;
revoke all on public.week_one_reviews,public.private_learning_plans from public,anon,authenticated;
grant select,insert,update on public.week_one_reviews,public.private_learning_plans to authenticated;
create policy reviews_read on public.week_one_reviews for select to authenticated using(
 (select private.is_instructor()) or (user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=week_one_reviews.user_id and e.active))
);
create policy reviews_insert on public.week_one_reviews for insert to authenticated with check(
 (select private.is_instructor()) and exists(select 1 from public.enrollments e where e.user_id=week_one_reviews.user_id and e.active)
);
create policy reviews_update on public.week_one_reviews for update to authenticated using(
 (select private.is_instructor()) and exists(select 1 from public.enrollments e where e.user_id=week_one_reviews.user_id and e.active)
) with check(
 (select private.is_instructor()) and exists(select 1 from public.enrollments e where e.user_id=week_one_reviews.user_id and e.active)
);
create policy plans_read on public.private_learning_plans for select to authenticated using(
 (select private.is_instructor()) or (user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=private_learning_plans.user_id and e.active and e.programme='private'))
);
create policy plans_insert on public.private_learning_plans for insert to authenticated with check(
 (select private.is_instructor()) and exists(select 1 from public.enrollments e where e.user_id=private_learning_plans.user_id and e.active and e.programme='private')
);
create policy plans_update on public.private_learning_plans for update to authenticated using(
 (select private.is_instructor()) and exists(select 1 from public.enrollments e where e.user_id=private_learning_plans.user_id and e.active and e.programme='private')
) with check(
 (select private.is_instructor()) and exists(select 1 from public.enrollments e where e.user_id=private_learning_plans.user_id and e.active and e.programme='private')
);
commit;
