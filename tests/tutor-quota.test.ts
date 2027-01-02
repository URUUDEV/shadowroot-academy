import {PGlite} from '@electric-sql/pglite'
import {beforeAll,afterAll,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
const db=new PGlite()
const [adult,minor,pending,second]=Array.from({length:4},(_,i)=>'90000000-0000-4000-8000-'+String(i+1).padStart(12,'0'))
const secret='test-only-secret-that-is-long-enough'
async function actor(id:string|null){await db.exec('reset role');await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(id?{sub:id,aal:'aal1'}:{})]);await db.exec(id?'set role authenticated':'set role anon')}
async function reserve(step=1,key=secret){return (await db.query<{reserve_tutor_hint:boolean}>('select public.reserve_tutor_hint($1,$2)',[step,key])).rows[0].reserve_tutor_hint}
beforeAll(async()=>{
 await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;grant usage on schema auth to authenticated,anon;grant execute on function auth.jwt(),auth.uid() to authenticated,anon;`)
 for(const id of [adult,minor,pending,second])await db.query('insert into auth.users values($1)',[id])
 for(const f of ['migrations/20261228000000_cohort_launch.sql','manual/02_learning_mastery_and_live_classes.sql','manual/14_hybrid_tutor_quota.sql'])await db.exec(readFileSync(new URL('../supabase/'+f,import.meta.url),'utf8'))
 for(const [id,age] of [[adult,'adult'],[minor,'under18'],[second,'adult']]){
 const r=await db.query<{id:string}>("insert into public.applications(user_id,display_name,age_band,programme,experience,goal,agreement_version,status,guardian_verified) values($1,'Test learner',$2,'free','none','Learn to build apps','2026-12-28-v1','approved',true) returning id",[id,age])
 await db.query("insert into public.enrollments(user_id,application_id,programme) values($1,$2,'free')",[id,r.rows[0].id])
 }
},30000)
afterAll(()=>db.close())
it('fails closed with empty config and rejects anonymous, minors, pending, invalid secrets, direct reads and locked missions',async()=>{
 await actor(adult);await expect(reserve()).rejects.toThrow()
 await db.exec('reset role');await db.query("insert into private.tutor_config(secret_hash) values(sha256(convert_to($1,'UTF8')))",[secret])
 await actor(null);await expect(reserve()).rejects.toThrow()
 await actor(minor);await expect(reserve()).rejects.toThrow()
 await actor(pending);await expect(reserve()).rejects.toThrow()
 await actor(adult);await expect(reserve(1,'wrong'.repeat(8))).rejects.toThrow();await expect(reserve(2)).rejects.toThrow();await expect(db.query('select * from private.tutor_usage')).rejects.toThrow()
})
it('caps each learner to three reservations per CAT day without changing other learners',async()=>{await actor(adult);expect(await reserve()).toBe(true);expect(await reserve()).toBe(true);expect(await reserve()).toBe(true);expect(await reserve()).toBe(false);await actor(second);expect(await reserve()).toBe(true)})
it('enforces the global daily cap on all users',async()=>{
 await db.exec('reset role')
 // Seed count using synthetic test enrollments; this avoids external provider calls.
 for(let i=0;i<9;i++){const id='91000000-0000-4000-8000-'+String(i+1).padStart(12,'0');await db.query('insert into auth.users values($1)',[id]);const a=await db.query<{id:string}>("insert into public.applications(user_id,display_name,age_band,programme,experience,goal,agreement_version,status) values($1,'Test learner','adult','private','none','Learn to build apps','2026-12-28-v1','approved') returning id",[id]);await db.query("insert into public.enrollments(user_id,application_id,programme) values($1,$2,'private')",[id,a.rows[0].id]);await db.query("insert into private.tutor_usage(user_id,usage_date,requests) values($1,timezone('Africa/Lusaka',now())::date,3)",[id])}
 await actor(second);expect(await reserve()).toBe(false)
})
