import {PGlite} from '@electric-sql/pglite'
import {beforeAll,afterAll,describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
const db=new PGlite()
const ids=Array.from({length:15},(_,i)=>'10000000-0000-4000-8000-'+String(i+1).padStart(12,'0'))
const staff=ids[0], first=ids[1], second=ids[2], minor=ids[3]
async function actor(user:string|null,aal='aal1'){
 await db.exec('reset role;')
 if(user)await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:user,aal})])
 else await db.query("select set_config('request.jwt.claims','{}',false)")
 await db.exec(user?'set role authenticated;':'set role anon;')
}
async function apply(user:string,programme='free',age='adult'){await actor(user);await db.query("insert into public.applications(user_id,display_name,age_band,programme,experience,goal,agreement_version) values ($1,'Fictional learner',$2,$3,'none','Learn to build applications','2026-12-28-v1')",[user,age,programme]);return (await db.query<{id:string}>('select id from public.applications')).rows[0].id}
async function review(id:string,guardian=false,paid=false){await actor(staff,'aal2');await db.query("select public.review_application_with_payment($1,'approved',$2,$3)",[id,guardian,paid])}
let a1:string,a2:string,a3:string
beforeAll(async()=>{
 await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key);
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
 grant usage on schema auth to authenticated,anon; grant execute on function auth.jwt(),auth.uid() to authenticated,anon;`)
 for(const id of ids)await db.query('insert into auth.users values($1)',[id])
 await db.exec(readFileSync(new URL('../supabase/migrations/20261228000000_cohort_launch.sql',import.meta.url),'utf8'))
 await db.exec(readFileSync(new URL('../supabase/manual/06_capacity_and_payment.sql',import.meta.url),'utf8'))
 await db.query('insert into public.instructors(user_id) values($1)',[staff])
 a1=await apply(first);a2=await apply(second,'private');a3=await apply(minor,'free','under18')
},30000)
afterAll(async()=>db.close())
describe('cohort launch database policies',()=>{
 it('rejects unauthenticated access',async()=>{await actor(null);await expect(db.query('select * from public.applications')).rejects.toThrow()})
 it('isolates learner applications',async()=>{await actor(first);expect((await db.query('select user_id from public.applications')).rows).toEqual([{user_id:first}])})
 it('prevents selecting other learner records and direct approval',async()=>{await actor(first);expect((await db.query('select * from public.applications where user_id=$1',[second])).rows).toHaveLength(0);await expect(db.query("update public.applications set status='approved' where user_id=$1",[first])).rejects.toThrow();await expect(db.query("select public.review_application($1,'approved',false)",[a1])).rejects.toThrow()})
 it('does not allow staff to approve or read all applicants without MFA',async()=>{await actor(staff);expect((await db.query('select * from public.applications')).rows).toHaveLength(0);await expect(db.query("select public.review_application($1,'approved',false)",[a1])).rejects.toThrow()})
 it('blocks minor admission without verified guardian approval',async()=>{await expect(review(a3)).rejects.toThrow('Guardian consent');await review(a3,true)})
 it('blocks private approval without payment through both APIs and denies learner tampering',async()=>{await expect(review(a2)).rejects.toThrow('Payment must be confirmed');await expect(db.query("select public.review_application($1,'approved',false)",[a2])).rejects.toThrow('Payment must be confirmed');await actor(second);await expect(db.query("update public.applications set payment_confirmed_at=now() where id=$1",[a2])).rejects.toThrow();await expect(db.query("select public.review_application_with_payment($1,'approved',false,true)",[a2])).rejects.toThrow();await actor(staff);await expect(db.query("select public.review_application_with_payment($1,'approved',false,true)",[a2])).rejects.toThrow()})
 it('approves free and private accounts, records audit, isolates enrollments',async()=>{await review(a1);await review(a2,false,true);expect((await db.query('select action from public.audit_events')).rows).toHaveLength(4);expect((await db.query("select payment_confirmed_at is not null as confirmed from public.applications where id=$1",[a2])).rows).toEqual([{confirmed:true}]);await actor(first);expect((await db.query('select programme from public.enrollments')).rows).toEqual([{programme:'free'}]);await actor(second);expect((await db.query('select programme from public.enrollments')).rows).toEqual([{programme:'private'}])})
 it('blocks submission impersonation and isolates evidence',async()=>{await actor(first);await db.query("insert into public.submissions(user_id,lesson_key,reflection,code) values($1,'week-1','I built a fictional task page','<h1>Test</h1>')",[first]);await expect(db.query("insert into public.submissions(user_id,lesson_key,reflection,code) values($1,'week-1','Fictional learner submission','<h1>Test</h1>')",[second])).rejects.toThrow();await actor(second);expect((await db.query('select * from public.submissions')).rows).toHaveLength(0);await actor(staff,'aal2');expect((await db.query('select * from public.submissions')).rows).toHaveLength(1)})
 it('enforces the ten-seat limit even through direct RPC',async()=>{for(const id of ids.slice(4,12)){const a=await apply(id);await review(a)}const over=await apply(ids[12]);expect((await db.query("select status from public.applications where id=$1",[over])).rows).toEqual([{status:'waitlisted'}]);expect((await db.query('select public.free_seats_remaining() as seats')).rows).toEqual([{seats:0}]);await expect(review(over)).rejects.toThrow('Cohort is full');await actor(staff,'aal2');expect((await db.query("select count(*)::int as seats from public.enrollments where programme='free'")).rows).toEqual([{seats:10}]);const privateOver=await apply(ids[13],'private');expect((await db.query("select status from public.applications where id=$1",[privateOver])).rows).toEqual([{status:'pending'}]);await review(privateOver,false,true)})
})
