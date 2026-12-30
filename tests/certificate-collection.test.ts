import {PGlite} from '@electric-sql/pglite'
import {beforeAll,afterAll,describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {certificateState} from '../lib/certificate-plan'
const db=new PGlite()
const staff='10000000-0000-4000-8000-000000000001',learner='10000000-0000-4000-8000-000000000002',other='10000000-0000-4000-8000-000000000003'
async function actor(user:string|null,aal='aal1'){
 await db.exec('reset role')
 await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(user?{sub:user,aal}:{})])
 await db.exec(user?'set role authenticated':'set role anon')
}
const sql=(query:string,values:unknown[]=[])=>db.query(query,values)
beforeAll(async()=>{
 await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key);
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
 grant usage on schema auth to authenticated,anon; grant execute on function auth.jwt(),auth.uid() to authenticated,anon;`)
 for(const id of [staff,learner,other])await sql('insert into auth.users values($1)',[id])
 for(const file of ['migrations/20261228000000_cohort_launch.sql','manual/02_learning_mastery_and_live_classes.sql','manual/03_lesson_publishing.sql','manual/07_certificate_collection.sql'])await db.exec(readFileSync(new URL('../supabase/'+file,import.meta.url),'utf8'))
 await sql('insert into public.instructors(user_id) values($1)',[staff])
 for(const id of [learner,other]){
  await sql("insert into public.applications(user_id,display_name,age_band,programme,experience,goal,agreement_version,status) values($1,'Fictional learner','adult','free','none','Learn to build apps','2026-12-28-v1','approved')",[id])
  await sql("insert into public.enrollments(user_id,application_id,programme) select user_id,id,programme from public.applications where user_id=$1",[id])
 }
 await sql("insert into public.course_lessons(week,title,lesson,task,security,question,choices) select w,'Test lesson',repeat('x',40),repeat('x',30),repeat('x',15),repeat('x',10),array['A','B','C'] from generate_series(2,8) w on conflict (week) do nothing")
},30000)
afterAll(async()=>db.close())
describe('certificate collection database gates',()=>{
 it('rejects anonymous access, learner approval and unpaid release',async()=>{
  await actor(null);await expect(sql('select * from public.certificate_awards')).rejects.toThrow()
  await actor(learner);await expect(sql("select public.review_certificate($1,'Fictional learner',true)",[learner])).rejects.toThrow('Not authorized')
  await expect(sql('select public.release_certificate($1,true)',[learner])).rejects.toThrow('Not authorized')
  await expect(sql("insert into public.certificate_awards(user_id,award_name,reviewed_by) values($1,'Fake award',$1)",[learner])).rejects.toThrow()
 })
 it('rejects instructor without verified MFA, incomplete course and premature release',async()=>{
  await actor(staff);await expect(sql("select public.review_certificate($1,'Fictional learner',true)",[learner])).rejects.toThrow('Not authorized')
  await actor(staff,'aal2');await expect(sql("select public.review_certificate($1,'Fictional learner',true)",[learner])).rejects.toThrow('Complete all eight weeks')
  await expect(sql('select public.release_certificate($1,true)',[learner])).rejects.toThrow('Completion requirements')
 })
 it('approves only complete learner; exposes preview-state without serial or paid timestamp',async()=>{
  await db.exec('reset role')
  await sql("insert into public.learning_progress(user_id,step,score,completed,checks,reflection) select $1,s,100,true,'{}','Fictional reflection' from generate_series(1,6)s",[learner])
  await sql("insert into public.course_attempts(user_id,week,score,completed,checks,reflection,evidence) select $1,w,100,true,'{}','Fictional reflection','Fictional evidence' from generate_series(2,8)w",[learner])
  await actor(staff,'aal2')
  await expect(sql('select public.release_certificate($1,true)',[learner])).rejects.toThrow('Award not reviewed')
  await expect(sql("select public.review_certificate($1,'Fictional learner',false)",[learner])).rejects.toThrow('Final review confirmation')
  await sql("select public.review_certificate($1,'Fictional learner',true)",[learner])
  await actor(learner)
  expect((await sql('select fee_zmw,paid_at,serial from public.certificate_awards')).rows).toEqual([{fee_zmw:100,paid_at:null,serial:null}])
  await expect(sql('update public.certificate_awards set paid_at=now()')).rejects.toThrow()
  await actor(other);expect((await sql('select * from public.certificate_awards')).rows).toHaveLength(0)
 })
 it('requires explicit K100 verification, creates one serial and audits release',async()=>{
  await actor(staff,'aal2');await expect(sql('select public.release_certificate($1,false)',[learner])).rejects.toThrow('Verify K100')
  await sql('select public.release_certificate($1,true)',[learner])
  const released=(await sql('select serial,paid_at from public.certificate_awards')).rows[0] as Record<string,unknown>
  expect(released.serial).toMatch(/^SR-C01-/);expect(released.paid_at).toBeTruthy()
  await expect(sql('select public.release_certificate($1,true)',[learner])).rejects.toThrow('already released')
  expect((await sql("select action from public.audit_events where action like 'certificate.%' order by id")).rows).toEqual([{action:'certificate.review_approved'},{action:'certificate.payment_confirmed_and_released'}])
  await actor(learner);expect((await sql('select serial from public.certificate_awards')).rows).toEqual([{serial:released.serial}])
 })
})
describe('official document state',()=>{
 const award={award_name:'Test',fee_zmw:100,reviewed_at:'date',paid_at:null,serial:null}
 it('only releases complete, approved, paid record with unique serial',()=>{
  expect(certificateState(false,award)).toBe('learning')
  expect(certificateState(true,null)).toBe('review')
  expect(certificateState(true,award)).toBe('payment')
  expect(certificateState(true,{...award,paid_at:'date',serial:null})).toBe('payment')
  expect(certificateState(true,{...award,paid_at:'date',serial:'SR-C01-test'})).toBe('released')
  expect(certificateState(false,{...award,paid_at:'date',serial:'SR-C01-test'})).toBe('learning')
 })
})
