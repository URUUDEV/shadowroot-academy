-- Dedicated Shadowroot Academy project only. Run once after 01 and 02.
begin;
create table public.course_lessons(
 id uuid not null unique default gen_random_uuid(),week int primary key check(week between 2 and 8),
 title text not null check(length(trim(title)) between 3 and 120),
 lesson text not null check(length(trim(lesson)) between 40 and 16000),
 task text not null check(length(trim(task)) between 30 and 8000),
 security text not null check(length(trim(security)) between 15 and 4000),
 question text not null check(length(trim(question)) between 10 and 500),
 choices text[] not null check(cardinality(choices)=3 and array_position(choices,null) is null and length(trim(choices[1])) between 1 and 300 and length(trim(choices[2])) between 1 and 300 and length(trim(choices[3])) between 1 and 300 and choices[1]<>choices[2] and choices[1]<>choices[3] and choices[2]<>choices[3]),
 published_at timestamptz,updated_at timestamptz not null default now()
);
create table private.course_answer_keys(week int primary key references public.course_lessons(week) on delete cascade,answer int not null check(answer between 1 and 3));
create table public.course_attempts(
 user_id uuid not null references public.enrollments(user_id) on delete cascade,week int not null references public.course_lessons(week),
 score int not null check(score between 0 and 100),completed boolean not null,attempts int not null default 1 check(attempts>0),
 checks jsonb not null,reflection text not null check(length(reflection)<=1500),evidence text not null check(length(evidence)<=25000),
 feedback text not null default '' check(length(feedback)<=2000),updated_at timestamptz not null default now(),
 primary key(user_id,week)
);
alter table public.course_lessons enable row level security;
alter table private.course_answer_keys enable row level security;
alter table public.course_attempts enable row level security;
revoke all on public.course_lessons,public.course_attempts,private.course_answer_keys from public,anon,authenticated;
grant select on public.course_lessons,public.course_attempts to authenticated;
create function private.course_week_eligible(p_week int) returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and p_week between 2 and 8
 and exists(select 1 from public.enrollments where user_id=auth.uid() and active)
 and (select count(*) from public.learning_progress where user_id=auth.uid() and completed)=6
 and not exists(select 1 from generate_series(2,p_week-1) prior(week) where not exists(
  select 1 from public.course_attempts a where a.user_id=auth.uid() and a.week=prior.week and a.completed
 ));
$$;
revoke all on function private.course_week_eligible(int) from public,anon;
grant execute on function private.course_week_eligible(int) to authenticated;
create policy lesson_read on public.course_lessons for select to authenticated using(
 (select private.is_instructor()) or (published_at is not null and private.course_week_eligible(week))
);
create policy attempt_read on public.course_attempts for select to authenticated using(
 (select private.is_instructor()) or (user_id=(select auth.uid()) and exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active))
);
create function private.save_course_lesson(p_week int,p_content jsonb) returns void language plpgsql security definer set search_path='' as $$
declare lesson_id uuid; answer_idx int; options text[];
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501'; end if;
 if p_week is null or p_week not between 2 and 8 or jsonb_typeof(p_content) is distinct from 'object' or jsonb_typeof(p_content->'choices') is distinct from 'array' or jsonb_typeof(p_content->'answer') is distinct from 'number' then raise exception 'Invalid lesson'; end if;
 if exists(select 1 from jsonb_array_elements(p_content->'choices') c where jsonb_typeof(c)<>'string') then raise exception 'Invalid choices'; end if;
 options:=array(select jsonb_array_elements_text(p_content->'choices'));answer_idx:=(p_content->>'answer')::int;
 insert into public.course_lessons(week,title,lesson,task,security,question,choices)
 values(p_week,trim(p_content->>'title'),trim(p_content->>'lesson'),trim(p_content->>'task'),trim(p_content->>'security'),trim(p_content->>'question'),options)
 on conflict(week) do update set title=excluded.title,lesson=excluded.lesson,task=excluded.task,security=excluded.security,question=excluded.question,choices=excluded.choices,updated_at=now()
 where course_lessons.published_at is null returning id into lesson_id;
 if not found then raise exception 'Published lesson is immutable'; end if;
 insert into private.course_answer_keys(week,answer) values(p_week,answer_idx) on conflict(week) do update set answer=excluded.answer;
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'lesson_draft_saved',lesson_id);
end;$$;
create function private.publish_course_lesson(p_week int) returns void language plpgsql security definer set search_path='' as $$
declare lesson_id uuid;
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501'; end if;
 if p_week is null or p_week not between 2 and 8 then raise exception 'Invalid week';end if;
 perform 1 from public.course_lessons where week=p_week and published_at is null for update;
 if not found then raise exception 'Draft required';end if;
 if p_week>2 and not exists(select 1 from public.course_lessons where week=p_week-1 and published_at is not null) then raise exception 'Publish previous week first';end if;
 if not exists(select 1 from private.course_answer_keys where week=p_week) then raise exception 'Answer required';end if;
 update public.course_lessons set published_at=now(),updated_at=now() where week=p_week returning id into lesson_id;
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'lesson_published',lesson_id);
end;$$;
create function private.get_course_answer(p_week int) returns int language plpgsql security definer set search_path='' as $$
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501';end if;
 return (select answer from private.course_answer_keys where week=p_week);
end;$$;
create function private.submit_course_attempt(p_week int,p_answer int,p_reflection text,p_evidence text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); answer_key int; checks jsonb; points int; passed boolean; old_attempt public.course_attempts%rowtype;
begin
 if uid is null then raise exception 'Not authorized' using errcode='42501';end if;
 perform 1 from public.enrollments where user_id=uid and active for update;
 if not found or not private.course_week_eligible(p_week) then raise exception 'Prior learning required' using errcode='42501';end if;
 select k.answer into answer_key from private.course_answer_keys k join public.course_lessons l using(week) where k.week=p_week and l.published_at is not null;
 if not found then raise exception 'Lesson not released' using errcode='42501';end if;
 if p_answer is null or p_answer not between 1 and 3 or p_reflection is null or p_evidence is null or length(p_reflection)>1500 or length(p_evidence)>25000 then raise exception 'Invalid attempt';end if;
 select * into old_attempt from public.course_attempts where user_id=uid and week=p_week for update;
 if found and old_attempt.completed then return jsonb_build_object('score',old_attempt.score,'passed',true);end if;
 checks:=jsonb_build_object('Knowledge check',p_answer=answer_key,'Reflection provided',length(trim(p_reflection))>=30,'Project evidence provided',length(trim(p_evidence))>=40);
 points:=(case when p_answer=answer_key then 40 else 0 end)+(case when length(trim(p_reflection))>=30 then 30 else 0 end)+(case when length(trim(p_evidence))>=40 then 30 else 0 end);
 passed:=points=100;
 insert into public.course_attempts(user_id,week,score,completed,checks,reflection,evidence)
 values(uid,p_week,points,passed,checks,trim(p_reflection),trim(p_evidence))
 on conflict(user_id,week) do update set score=excluded.score,completed=excluded.completed,checks=excluded.checks,reflection=excluded.reflection,evidence=excluded.evidence,attempts=course_attempts.attempts+1,feedback='',updated_at=now();
 return jsonb_build_object('score',points,'passed',passed);
end;$$;
create function private.review_course_attempt(p_user uuid,p_week int,p_attempt int,p_feedback text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501';end if;
 if p_feedback is null or length(trim(p_feedback)) not between 3 and 2000 then raise exception 'Invalid feedback';end if;
 update public.course_attempts set feedback=trim(p_feedback) where user_id=p_user and week=p_week and attempts=p_attempt;
 if not found then raise exception 'Attempt changed or not found';end if;
 insert into public.audit_events(actor_id,action,subject_id) values(auth.uid(),'lesson_feedback_saved',p_user);
end;$$;
-- Staff-only and learner-specific authorization is enforced inside each private function.
revoke all on function private.save_course_lesson(int,jsonb),private.publish_course_lesson(int),private.get_course_answer(int),private.submit_course_attempt(int,int,text,text),private.review_course_attempt(uuid,int,int,text) from public,anon;
grant execute on function private.save_course_lesson(int,jsonb),private.publish_course_lesson(int),private.get_course_answer(int),private.submit_course_attempt(int,int,text,text),private.review_course_attempt(uuid,int,int,text) to authenticated;
create function public.save_course_lesson(p_week int,p_content jsonb) returns void language sql security invoker set search_path='' as $$select private.save_course_lesson(p_week,p_content);$$;
create function public.publish_course_lesson(p_week int) returns void language sql security invoker set search_path='' as $$select private.publish_course_lesson(p_week);$$;
create function public.get_course_answer(p_week int) returns int language sql security invoker set search_path='' as $$select private.get_course_answer(p_week);$$;
create function public.submit_course_attempt(p_week int,p_answer int,p_reflection text,p_evidence text) returns jsonb language sql security invoker set search_path='' as $$select private.submit_course_attempt(p_week,p_answer,p_reflection,p_evidence);$$;
create function public.review_course_attempt(p_user uuid,p_week int,p_attempt int,p_feedback text) returns void language sql security invoker set search_path='' as $$select private.review_course_attempt(p_user,p_week,p_attempt,p_feedback);$$;
revoke all on function public.save_course_lesson(int,jsonb),public.publish_course_lesson(int),public.get_course_answer(int),public.submit_course_attempt(int,int,text,text),public.review_course_attempt(uuid,int,int,text) from public,anon;
grant execute on function public.save_course_lesson(int,jsonb),public.publish_course_lesson(int),public.get_course_answer(int),public.submit_course_attempt(int,int,text,text),public.review_course_attempt(uuid,int,int,text) to authenticated;
-- Editable draft only. Release is an explicit MFA instructor action.
insert into public.course_lessons(week,title,lesson,task,security,question,choices) values(2,'Make TaskHub interactive',
$lesson$Goal: make your TaskHub page easier to use and understand. Start with the HTML page from Week 1. A webpage has three jobs: HTML is the structure, CSS is the appearance, and JavaScript is the behavior. Imagine a house: HTML is the rooms, CSS is the paint and arrangement, JavaScript is the switches and doorbell.

1. CSS: add a style element inside head. Try body { font-family: system-ui; background: #f1f5f2; } and button { padding: 10px; } . Change one property at a time and observe the effect.
2. JavaScript: give a paragraph id="status" and a button id="mark". Place a script at the end of body. Use document.getElementById("mark").addEventListener("click", () => { document.getElementById("status").textContent = "Task completed"; }); . Run your own file locally after reviewing the code. Observe how the text changes.
3. Test: click the button, reload, and check the page on a narrow screen. The change disappears after reload because there is no persistent storage yet. Record what happened and one improvement.
4. AI: ask an AI tool why an event listener is useful. Compare the answer with your own experiment, and explain it in your own words. Never copy code without reading and testing it.

The Academy editor does not execute arbitrary JavaScript; use your reviewed local HTML file for this exercise.$lesson$,
$task$Improve your Week 1 fictional TaskHub page. Add CSS for readability, a button that changes the text of a status paragraph using JavaScript, and a short testing record. Paste your own code and notes as project evidence. In your reflection explain HTML, CSS and JavaScript in your own words, what your click test showed, and why reloading loses the change. Save the project locally and optionally commit it to your private Git repository.$task$,
'Use fictional data. Use textContent to display plain text rather than inserting untrusted HTML. Do not paste passwords, API keys, or personal details into the project or an AI tool.',
'Which approach is safer for displaying a plain-text task name supplied by a user?',
array['Insert it as raw HTML','Use textContent to display it as text','Share the user information with an AI tool']);
insert into private.course_answer_keys(week,answer) values(2,2);
commit;
