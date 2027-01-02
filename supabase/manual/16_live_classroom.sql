begin;
-- A classroom round is separate from attendance, submissions and marks.
create table public.classroom_rounds(
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.live_classes(id) on delete cascade,
 stage integer not null check(stage between 1 and 6),
 opened_at timestamptz not null default now(),
 closed_at timestamptz,
 check(closed_at is null or closed_at>=opened_at)
);
create unique index classroom_one_open_round on public.classroom_rounds(class_id) where closed_at is null;
create index classroom_rounds_class_time on public.classroom_rounds(class_id,opened_at desc);
create table public.classroom_answers(
 round_id uuid not null references public.classroom_rounds(id) on delete cascade,
 user_id uuid not null references public.enrollments(user_id) on delete cascade,
 choice integer not null check(choice between 1 and 3),
 confidence text not null check(confidence in ('ready','need_help')),
 answered_at timestamptz not null default now(),
 primary key(round_id,user_id)
);
create index classroom_answers_user on public.classroom_answers(user_id);
alter table public.classroom_rounds enable row level security;
alter table public.classroom_answers enable row level security;
revoke all on public.classroom_rounds,public.classroom_answers from public,anon,authenticated;
grant select on public.classroom_rounds,public.classroom_answers to authenticated;
-- Reuse the existing visible class and enrollment policies, but exclude shared orientation.
create policy classroom_round_read on public.classroom_rounds for select to authenticated using(
 (select private.is_instructor()) or exists(
  select 1 from public.live_classes c join public.enrollments e on e.user_id=(select auth.uid())
  where c.id=classroom_rounds.class_id and c.status='scheduled' and not c.shared_orientation
  and e.active and e.cohort='C01' and e.created_at<=c.starts_at+c.duration*interval '1 minute'
  and (c.programme='free' and e.programme='free' or c.programme='private' and e.programme='private' and c.learner_user_id=e.user_id)
 )
);
create policy classroom_answer_read on public.classroom_answers for select to authenticated using(
 (select private.is_instructor()) or (user_id=(select auth.uid()) and exists(select 1 from public.classroom_rounds r where r.id=classroom_answers.round_id))
);
-- Only these explicitly authorized, locked operations can write. Public RPC wrappers are invokers.
create function private.open_classroom_round(p_class uuid,p_stage integer) returns uuid language plpgsql security definer set search_path='' as $$
declare c public.live_classes%rowtype; existing uuid; result uuid;
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501';end if;
 if p_stage is null or p_stage not between 1 and 6 then raise exception 'Invalid stage';end if;
 select * into c from public.live_classes where id=p_class for update;
 if not found or c.status<>'scheduled' or c.shared_orientation or now()<c.starts_at-interval '15 minutes' or now()>=c.starts_at+(c.duration+15)*interval '1 minute' then raise exception 'Classroom is outside its session window';end if;
 select id into existing from public.classroom_rounds where class_id=p_class and stage=p_stage and closed_at is null;
 if found then return existing;end if;
 update public.classroom_rounds set closed_at=now() where class_id=p_class and closed_at is null;
 insert into public.classroom_rounds(class_id,stage) values(p_class,p_stage) returning id into result;
 return result;
end;$$;
create function private.close_classroom_round(p_class uuid,p_round uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.is_instructor() then raise exception 'Not authorized' using errcode='42501';end if;
 perform 1 from public.live_classes where id=p_class for update;
 if not found then raise exception 'Invalid class';end if;
 update public.classroom_rounds set closed_at=now() where id=p_round and class_id=p_class and closed_at is null;
end;$$;
create function private.answer_classroom_round(p_class uuid,p_round uuid,p_choice integer,p_confidence text) returns void language plpgsql security definer set search_path='' as $$
declare c public.live_classes%rowtype;
begin
 if auth.uid() is null then raise exception 'Not authorized' using errcode='42501';end if;
 if p_choice is null or p_choice not between 1 and 3 or p_confidence is null or p_confidence not in ('ready','need_help') then raise exception 'Invalid answer';end if;
 -- Serialize with open/close/cancel via the same parent row lock.
 select * into c from public.live_classes where id=p_class for update;
 if not found or c.status<>'scheduled' or c.shared_orientation or now()<c.starts_at-interval '15 minutes' or now()>=c.starts_at+(c.duration+15)*interval '1 minute' then raise exception 'Classroom is closed';end if;
 if not exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.active and e.cohort='C01' and e.created_at<=c.starts_at+c.duration*interval '1 minute' and (c.programme='free' and e.programme='free' or c.programme='private' and e.programme='private' and c.learner_user_id=e.user_id)) then raise exception 'Not eligible' using errcode='42501';end if;
 if not exists(select 1 from public.classroom_rounds r where r.id=p_round and r.class_id=p_class and r.closed_at is null) then raise exception 'Activity closed';end if;
 -- One immutable response per round. A network retry cannot change the original answer.
 insert into public.classroom_answers(round_id,user_id,choice,confidence) values(p_round,auth.uid(),p_choice,p_confidence) on conflict(round_id,user_id) do nothing;
end;$$;
revoke all on function private.open_classroom_round(uuid,integer),private.close_classroom_round(uuid,uuid),private.answer_classroom_round(uuid,uuid,integer,text) from public,anon,authenticated;
grant execute on function private.open_classroom_round(uuid,integer),private.close_classroom_round(uuid,uuid),private.answer_classroom_round(uuid,uuid,integer,text) to authenticated;
create function public.open_classroom_round(p_class uuid,p_stage integer) returns uuid language sql security invoker set search_path='' as $$select private.open_classroom_round(p_class,p_stage)$$;
create function public.close_classroom_round(p_class uuid,p_round uuid) returns void language sql security invoker set search_path='' as $$select private.close_classroom_round(p_class,p_round)$$;
create function public.answer_classroom_round(p_class uuid,p_round uuid,p_choice integer,p_confidence text) returns void language sql security invoker set search_path='' as $$select private.answer_classroom_round(p_class,p_round,p_choice,p_confidence)$$;
revoke all on function public.open_classroom_round(uuid,integer),public.close_classroom_round(uuid,uuid),public.answer_classroom_round(uuid,uuid,integer,text) from public,anon,authenticated;
grant execute on function public.open_classroom_round(uuid,integer),public.close_classroom_round(uuid,uuid),public.answer_classroom_round(uuid,uuid,integer,text) to authenticated;
commit;
