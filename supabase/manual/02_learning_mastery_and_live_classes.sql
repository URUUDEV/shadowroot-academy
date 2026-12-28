-- Run once in the dedicated Shadowroot Academy Supabase SQL editor, after cohort launch.
begin;
create table public.learning_progress (
 user_id uuid not null references public.enrollments(user_id) on delete cascade,
 step int not null check(step between 1 and 6),
 score int not null check(score between 0 and 100),
 completed boolean not null,
 attempts int not null default 1,
 checks jsonb not null,
 reflection text not null,
 code text not null default '',
 updated_at timestamptz not null default now(),
 primary key(user_id,step)
);
alter table public.learning_progress enable row level security;
revoke all on public.learning_progress from public,anon,authenticated;
grant select on public.learning_progress to authenticated;
create policy progress_read on public.learning_progress for select to authenticated using(
 (user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active))
 or (select private.is_instructor())
);
create function private.mark_learning_task(p_step int,p_answer int,p_reflection text,p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); checks jsonb; points int; passed boolean; clean text;
begin
 if uid is null then raise exception 'Not authorized' using errcode='42501'; end if;
 perform 1 from public.enrollments where user_id=uid and active for update;
 if not found then raise exception 'Active enrollment required' using errcode='42501'; end if;
 if p_step is null or p_step not between 1 and 6 or p_reflection is null or p_code is null or length(p_reflection)>1500 or length(p_code)>25000 then raise exception 'Invalid submission'; end if;
 if p_step>1 and not exists(select 1 from public.learning_progress where user_id=uid and step=p_step-1 and completed) then raise exception 'Previous mission is required'; end if;
 checks:=jsonb_build_object('Reflection (20 characters minimum)',length(trim(p_reflection))>=20);
 if p_step=3 then
  clean:=regexp_replace(lower(p_code),'<!--.*?-->|<(script|style|template|noscript)[^>]*>.*?</\1\s*>','','gs');
  checks:=checks || jsonb_build_object(
   'Heading with text',clean ~ '<h1(\s[^>]*)?>\s*[^<[:space:]][^<]*</h1\s*>',
   'Paragraph with text',clean ~ '<p(\s[^>]*)?>\s*[^<[:space:]][^<]*</p\s*>',
   'List with four items',clean ~ '<(ul|ol)(\s[^>]*)?>' and (select count(*) from regexp_matches(clean,'<li(\s[^>]*)?>\s*[^<[:space:]][^<]*</li\s*>','g'))>=4,
   'Label and input',clean ~ '<label(\s[^>]*)?>\s*[^<[:space:]][^<]*</label\s*>' and clean ~ '<input(\s[^>]*)?>',
   'Button with text',clean ~ '<button(\s[^>]*)?>\s*[^<[:space:]][^<]*</button\s*>');
 else
  checks:=checks || jsonb_build_object('Knowledge check',coalesce(p_answer=case p_step when 1 then 2 when 2 then 1 when 4 then 3 when 5 then 2 when 6 then 1 end,false));
 end if;
 select round(100.0*count(*) filter(where value='true'::jsonb)/count(*))::int,bool_and(value='true'::jsonb) into points,passed from jsonb_each(checks);
 insert into public.learning_progress(user_id,step,score,completed,checks,reflection,code)
 values(uid,p_step,points,passed,checks,trim(p_reflection),case when p_step=3 then p_code else '' end)
 on conflict(user_id,step) do update set score=case when learning_progress.completed then learning_progress.score else excluded.score end,
 completed=learning_progress.completed or excluded.completed,attempts=learning_progress.attempts+1,
 checks=case when learning_progress.completed then learning_progress.checks else excluded.checks end,
 reflection=case when learning_progress.completed then learning_progress.reflection else excluded.reflection end,
 code=case when learning_progress.completed then learning_progress.code else excluded.code end,updated_at=now();
 return jsonb_build_object('score',points,'passed',passed,'checks',checks);
end;
$$;
revoke all on function private.mark_learning_task(int,int,text,text) from public,anon;
grant execute on function private.mark_learning_task(int,int,text,text) to authenticated;
create function public.mark_learning_task(p_step int,p_answer int,p_reflection text,p_code text)
returns jsonb language sql security invoker set search_path='' as $$
 select private.mark_learning_task(p_step,p_answer,p_reflection,p_code);
$$;
revoke all on function public.mark_learning_task(int,int,text,text) from public,anon;
grant execute on function public.mark_learning_task(int,int,text,text) to authenticated;

create table public.live_classes(
 id uuid primary key default gen_random_uuid(),
 programme text not null check(programme in ('free','private')),
 learner_user_id uuid references public.enrollments(user_id) on delete cascade,
 title text not null check(length(title) between 3 and 100),
 starts_at timestamptz not null,
 duration int not null check(duration between 15 and 120),
 join_url text not null check(join_url ~ '^https://meet\.google\.com/[a-z]{3}-[a-z]{4}-[a-z]{3}$'),
 status text not null default 'scheduled' check(status in ('scheduled','cancelled')),
 created_by uuid not null default auth.uid() references auth.users(id),
 check((programme='free' and learner_user_id is null) or (programme='private' and learner_user_id is not null))
);
alter table public.live_classes enable row level security;
revoke all on public.live_classes from public,anon,authenticated;
grant select on public.live_classes to authenticated;
grant insert(programme,learner_user_id,title,starts_at,duration,join_url) on public.live_classes to authenticated;
grant update(status) on public.live_classes to authenticated;
create policy class_read on public.live_classes for select to authenticated using(
 (select private.is_instructor()) or (status='scheduled' and exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active and e.programme=live_classes.programme and (live_classes.programme='free' or live_classes.learner_user_id=e.user_id)))
);
create policy class_insert on public.live_classes for insert to authenticated with check(
 (select private.is_instructor()) and created_by=auth.uid() and status='scheduled' and
 (programme='free' or exists(select 1 from public.enrollments e where e.user_id=learner_user_id and e.active and e.programme='private'))
);
create policy class_cancel on public.live_classes for update to authenticated using((select private.is_instructor()) and status='scheduled') with check((select private.is_instructor()) and status='cancelled');
commit;
