import {PGlite} from '@electric-sql/pglite'
import {beforeAll,afterAll,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {validPushEndpoint} from '../lib/push-validation'
const db=new PGlite(),ids=Array.from({length:5},(_,i)=>'60000000-0000-4000-8000-'+String(i+1).padStart(12,'0'))
const [staff,free,paid,other,pending]=ids
const endpoint=(i:number)=>'https://fcm.googleapis.com/fcm/send/test'+i
const secret='test-only-not-a-real-secret'
let announcement:string,chat:string
async function actor(id:string|null,aal='aal1'){await db.exec('reset role');await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(id?{sub:id,aal}:{})]);await db.exec(id?'set role authenticated':'set role anon')}
async function register(i:number,url=endpoint(i)){await db.query('select public.save_push_device($1,$2,$3)',[url,'A'.repeat(87),'A'.repeat(22)])}
async function publish(audience:string){return (await db.query<{id:string}>("select public.publish_academy_announcement($1,'Class reminder','Open your live class page.') as id",[audience])).rows[0].id}
async function claim(event:string,kind:string,key=secret){return (await db.query<{endpoint:string}>('select endpoint from public.claim_push_recipients($1,$2,$3)',[event,kind,key])).rows.map(r=>r.endpoint)}
beforeAll(async()=>{
 await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;grant usage on schema auth to authenticated,anon;grant execute on function auth.jwt(),auth.uid() to authenticated,anon;`)
 for(const id of ids)await db.query('insert into auth.users values($1)',[id])
 for(const f of ['migrations/20261228000000_cohort_launch.sql','manual/10_academy_chat.sql','manual/11_announcements_and_push.sql'])await db.exec(readFileSync(new URL('../supabase/'+f,import.meta.url),'utf8'))
 await db.query("insert into private.push_config(secret_hash) values(sha256(convert_to($1,'UTF8')))",[secret])
 await db.query('insert into public.instructors(user_id) values($1)',[staff])
 for(const [id,programme] of [[free,'free'],[paid,'private'],[other,'private']]){
 const a=await db.query<{id:string}>("insert into public.applications(user_id,display_name,age_band,programme,experience,goal,agreement_version,status) values($1,'Test learner','adult',$2,'none','Learn to build apps','2026-12-28-v1','approved') returning id",[id,programme])
 await db.query('insert into public.enrollments(user_id,application_id,programme) values($1,$2,$3)',[id,a.rows[0].id,programme])
 }
},30000)
afterAll(()=>db.close())
it('allows only recognized HTTPS push hosts',()=>{expect(validPushEndpoint(endpoint(1))).toBe(true);for(const url of ['http://fcm.googleapis.com/fcm/send/a','https://fcm.googleapis.com.evil.com/a','https://evil.com/a','https://fcm.googleapis.com@evil.com/a','https://fcm.googleapis.com:444/a','https://127.0.0.1/a'])expect(validPushEndpoint(url)).toBe(false)})
it('allows eligible users to register only their own device and prohibits endpoint spoofing',async()=>{await actor(pending);await expect(register(0)).rejects.toThrow();await actor(staff);await expect(register(0)).rejects.toThrow();await actor(staff,'aal2');await register(0);await actor(free);await expect(register(1,'https://evil.test/endpoint')).rejects.toThrow();await register(1);await expect(register(0)).rejects.toThrow();await expect(db.query('select * from private.push_devices')).rejects.toThrow();await actor(paid);await register(2);await actor(other);await register(3)})
it('restricts staff announcements, scopes recipients, requires secret and refuses replay',async()=>{await actor(free);await expect(publish('all')).rejects.toThrow();await actor(staff);await expect(publish('all')).rejects.toThrow();await actor(staff,'aal2');announcement=await publish('free');await expect(claim(announcement,'announcement','incorrect')).rejects.toThrow();expect(await claim(announcement,'announcement')).toEqual([endpoint(1)]);expect(await claim(announcement,'announcement')).toEqual([]);await actor(paid);expect((await db.query('select id from public.academy_announcements')).rows).toHaveLength(0);await actor(free);expect((await db.query('select id from public.academy_announcements')).rows).toEqual([{id:announcement}]);await expect(claim(announcement,'announcement')).rejects.toThrow()})
it('private chat alerts target only the other participant and instructor, never other learners',async()=>{await actor(paid);chat=(await db.query<{id:string}>("select public.send_chat_message($1,'Private question') as id",[paid])).rows[0].id;expect(await claim(chat,'chat')).toEqual([endpoint(0)]);await actor(staff,'aal2');const reply=(await db.query<{id:string}>("select public.send_chat_message($1,'Instructor reply') as id",[paid])).rows[0].id;expect(await claim(reply,'chat')).toEqual([endpoint(2)])})
it('recipient opt-out and revoked enrollment stop delivery',async()=>{await actor(free);await db.query('select public.remove_push_device($1)',[endpoint(1)]);await db.exec('reset role');await db.query('update public.enrollments set active=false where user_id=$1',[other]);await actor(staff,'aal2');const id=await publish('all');expect(await claim(id,'announcement')).toEqual([endpoint(2)]);await actor(null);await expect(db.query('select id from public.academy_announcements')).rejects.toThrow()})
