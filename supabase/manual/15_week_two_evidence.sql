begin;
-- Refuse to change the Week 2 rubric after any release or submission.
do $$ begin if exists(select 1 from public.course_lessons where week=2 and published_at is not null) or exists(select 1 from public.course_attempts where week=2) then raise exception 'Week 2 has already been released or attempted'; end if; end $$;
-- Week 2 requires three bounded source files and test notes. Structural, not runtime validation.
create function private.frontend_evidence_ok(raw text) returns boolean
language plpgsql immutable security invoker set search_path='' as $$
declare v jsonb;
begin
 if raw is null or length(raw)>25000 then return false;end if;
 begin v:=raw::jsonb;exception when invalid_text_representation then return false;end;
 if jsonb_typeof(v) is distinct from 'object' then return false;end if;
 return coalesce(v->'version'='1'::jsonb
 and jsonb_typeof(v->'html')='string' and length(trim(v->>'html')) between 10 and 7000
 and jsonb_typeof(v->'css')='string' and length(trim(v->>'css')) between 5 and 7000
 and jsonb_typeof(v->'js')='string' and length(trim(v->>'js')) between 10 and 7000
 and jsonb_typeof(v->'notes')='string' and length(trim(v->>'notes')) between 20 and 2000,false);
end;$$;
revoke all on function private.frontend_evidence_ok(text) from public,anon,authenticated;
create or replace function private.submit_course_attempt(p_week int,p_answer int,p_reflection text,p_evidence text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); answer_key int; checks jsonb; points int; passed boolean; old_attempt public.course_attempts%rowtype; evidence_ok boolean;
begin
 if uid is null then raise exception 'Not authorized' using errcode='42501';end if;
 perform 1 from public.enrollments where user_id=uid and active for update;
 if not found or not private.course_week_eligible(p_week) then raise exception 'Prior learning required' using errcode='42501';end if;
 select k.answer into answer_key from private.course_answer_keys k join public.course_lessons l using(week) where k.week=p_week and l.published_at is not null;
 if not found then raise exception 'Lesson not released' using errcode='42501';end if;
 if p_answer is null or p_answer not between 1 and 3 or p_reflection is null or p_evidence is null or length(p_reflection)>1500 or length(p_evidence)>25000 then raise exception 'Invalid attempt';end if;
 select * into old_attempt from public.course_attempts where user_id=uid and week=p_week for update;
 if found and old_attempt.completed then return jsonb_build_object('score',old_attempt.score,'passed',true);end if;
 evidence_ok:=case when p_week=2 then private.frontend_evidence_ok(p_evidence) else length(trim(p_evidence))>=40 end;
 checks:=jsonb_build_object('Knowledge check',p_answer=answer_key,'Reflection provided',length(trim(p_reflection))>=30,case when p_week=2 then 'Three source files and test notes' else 'Project evidence provided' end,evidence_ok);
 points:=(case when p_answer=answer_key then 40 else 0 end)+(case when length(trim(p_reflection))>=30 then 30 else 0 end)+(case when evidence_ok then 30 else 0 end);
 passed:=points=100;
 insert into public.course_attempts(user_id,week,score,completed,checks,reflection,evidence)
 values(uid,p_week,points,passed,checks,trim(p_reflection),trim(p_evidence))
 on conflict(user_id,week) do update set score=excluded.score,completed=excluded.completed,checks=excluded.checks,reflection=excluded.reflection,evidence=excluded.evidence,attempts=course_attempts.attempts+1,feedback='',updated_at=now();
 return jsonb_build_object('score',points,'passed',passed);
end;$$;
commit;
