import {PGlite} from '@electric-sql/pglite'
import {beforeAll,afterAll,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
const db=new PGlite(),ids=Array.from({length:6},(_,i)=>'84000000-0000-4000-8000-'+String(i+1).padStart(12,'0'))
const [staff,free,paid,other,pending,freePeer]=ids
let group:string,individual:string,future:string,round:string,privateRound:string
async function actor(id:string|null,aal='aal1'){await db.exec('reset role');await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(id?{sub:id,aal}:{})]);await db.exec(id?'set role authenticated':'set role anon')}
const open=async(c:string,stage:number)=>(await db.query<{id:string}>('select public.open_classroom_round($1,$2) as id',[c,stage])).rows[0].id
const answer=(c:string,r:string,choice=1)=>db.query("select public.answer_classroom_round($1,$2,$3,'need_help')",[c,r,choice])
async function fixture(programme:string,learner:string|null,offset:string){return (await db.query<{id:string}>("insert into public.live_classes(programme,learner_user_id,title,starts_at,duration,join_url,created_by) values($1,$2,'Test classroom',now()+$3::interval,60,'https://meet.google.com/abc-defg-hij',$4) returning id",[programme,learner,offset,staff])).rows[0].id}
beforeAll(async()=>{
 await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;grant usage on schema auth to authenticated,anon;grant execute on function auth.jwt(),auth.uid() to authenticated,anon;`)
 for(const id of ids)await db.query('insert into auth.users values($1)',[id])
 for(const f of ['migrations/20261228000000_cohort_launch.sql','manual/02_learning_mastery_and_live_classes.sql','manual/04_shared_orientation.sql','manual/16_live_classroom.sql'])await db.exec(readFileSync(new URL('../supabase/'+f,import.meta.url),'utf8'))
 await db.query('insert into public.instructors(user_id) values($1)',[staff])
 for(const [id,programme] of [[free,'free'],[paid,'private'],[other,'private'],[freePeer,'free']]){
 const a=await db.query<{id:string}>("insert into public.applications(user_id,display_name,age_band,programme,experience,goal,agreement_version,status) values($1,'Test learner','adult',$2,'none','Learn to build apps','2026-12-28-v1','approved') returning id",[id,programme])
 await db.query("insert into public.enrollments(user_id,application_id,programme,created_at) values($1,$2,$3,now()-interval '1 day')",[id,a.rows[0].id,programme])
 }
 group=await fixture('free',null,'-1 minute');individual=await fixture('private',paid,'-1 minute');future=await fixture('free',null,'2 hours')
},30000)
afterAll(()=>db.close())
it('requires MFA to open, rejects invalid stage and early session, and only opens one round',async()=>{
 await actor(free);await expect(open(group,1)).rejects.toThrow()
 await actor(staff);await expect(open(group,1)).rejects.toThrow()
 await actor(staff,'aal2');await expect(open(future,1)).rejects.toThrow();await expect(open(group,7)).rejects.toThrow()
 round=await open(group,1);expect(await open(group,1)).toBe(round);privateRound=await open(individual,2)
})
it('isolates free/private rounds, denies pending users and prevents direct inserts',async()=>{
 await actor(free);expect((await db.query('select id from public.classroom_rounds')).rows).toEqual([{id:round}]);await expect(answer(individual,privateRound)).rejects.toThrow()
 await expect(db.query('insert into public.classroom_answers(round_id,user_id,choice,confidence) values($1,$2,1,\'ready\')',[round,free])).rejects.toThrow()
 await actor(paid);expect((await db.query('select id from public.classroom_rounds')).rows).toEqual([{id:privateRound}]);await expect(answer(group,round)).rejects.toThrow()
 await actor(other);expect((await db.query('select * from public.classroom_rounds')).rows).toHaveLength(0);await expect(answer(individual,privateRound)).rejects.toThrow()
 await actor(pending);expect((await db.query('select * from public.classroom_rounds')).rows).toHaveLength(0);await expect(answer(group,round)).rejects.toThrow()
 await actor(null);await expect(db.query('select * from public.classroom_rounds')).rejects.toThrow()
})
it('accepts one immutable answer per round, no cross-class substitution, and hides answers from other learners',async()=>{
 await actor(free);await expect(answer(group,privateRound)).rejects.toThrow();await expect(answer(group,round,4)).rejects.toThrow();await answer(group,round,2);await answer(group,round,3)
 expect((await db.query('select choice from public.classroom_answers')).rows).toEqual([{choice:2}])
 await actor(freePeer);expect((await db.query('select * from public.classroom_rounds')).rows).toHaveLength(1);expect((await db.query('select * from public.classroom_answers')).rows).toHaveLength(0);
 await actor(paid);await answer(individual,privateRound,1);expect((await db.query('select choice from public.classroom_answers')).rows).toEqual([{choice:1}])
 await actor(staff,'aal2');expect((await db.query('select * from public.classroom_answers')).rows).toHaveLength(2)
})
it('closes old rounds on advancing, rejects stale answers, and denies after revocation or cancellation',async()=>{
 await actor(staff,'aal2');const next=await open(group,2);expect((await db.query('select count(*)::int as count from public.classroom_rounds where class_id=$1 and closed_at is null',[group])).rows).toEqual([{count:1}])
 await actor(free);await expect(answer(group,round)).rejects.toThrow();await answer(group,next)
 await actor(staff,'aal2');await db.query('select public.close_classroom_round($1,$2)',[group,next])
 await actor(free);await expect(answer(group,next)).rejects.toThrow()
 await db.exec('reset role');await db.query('update public.enrollments set active=false where user_id=$1',[paid]);await actor(paid);expect((await db.query('select * from public.classroom_answers')).rows).toHaveLength(0)
 await db.exec('reset role');await db.query("update public.live_classes set status='cancelled' where id=$1",[group]);await actor(free);expect((await db.query('select * from public.classroom_rounds')).rows).toHaveLength(0)
})
