import {PGlite} from '@electric-sql/pglite'
import {beforeAll,afterAll,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
const db=new PGlite(),ids=Array.from({length:5},(_,i)=>'20000000-0000-4000-8000-'+String(i+1).padStart(12,'0'))
const [staff,free,paid,other,pending]=ids
async function actor(id:string|null,aal='aal1'){await db.exec('reset role');await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(id?{sub:id,aal}:{})]);await db.exec(id?'set role authenticated':'set role anon')}
async function mark(step:number,answer:number,code=''){return (await db.query<{r:{passed:boolean,score:number}}>('select public.mark_learning_task($1,$2,$3,$4) as r',[step,answer,'Fictional learners need to track club tasks',code])).rows[0].r}
beforeAll(async()=>{
 await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;grant usage on schema auth to authenticated,anon;grant execute on function auth.jwt(),auth.uid() to authenticated,anon;`)
 for(const id of ids)await db.query('insert into auth.users values($1)',[id])
 await db.exec(readFileSync(new URL('../supabase/migrations/20261228000000_cohort_launch.sql',import.meta.url),'utf8'))
 await db.exec(readFileSync(new URL('../supabase/manual/02_learning_mastery_and_live_classes.sql',import.meta.url),'utf8'))
 await db.query('insert into public.instructors(user_id) values($1)',[staff])
 for(const [id,programme] of [[free,'free'],[paid,'private'],[other,'private']]){
  const a=await db.query<{id:string}>("insert into public.applications(user_id,display_name,age_band,programme,experience,goal,agreement_version,status) values($1,'Test learner','adult',$2,'none','Learn to build apps','2026-12-28-v1','approved') returning id",[id,programme])
  await db.query('insert into public.enrollments(user_id,application_id,programme) values($1,$2,$3)',[id,a.rows[0].id,programme])
 }
},30000)
afterAll(()=>db.close())
it('blocks unauthenticated and pending learners',async()=>{await actor(null);await expect(db.query('select * from public.learning_progress')).rejects.toThrow();await actor(pending);await expect(mark(1,2)).rejects.toThrow()})
it('enforces sequence and rejects direct writes',async()=>{await actor(free);await expect(mark(2,1)).rejects.toThrow();await expect(db.query("insert into public.learning_progress(user_id,step,score,completed,checks,reflection) values($1,1,100,true,'{}','fake')",[free])).rejects.toThrow();expect(await mark(1,1)).toMatchObject({passed:false,score:50});await expect(mark(2,1)).rejects.toThrow();expect(await mark(1,2)).toMatchObject({passed:true,score:100});expect(await mark(2,1)).toMatchObject({passed:true});expect(await mark(3,0,'<h1>Only a heading</h1>')).toMatchObject({passed:false});expect(await mark(3,0,'<!--<h1>Fake</h1>--><script><h1>Fake</h1></script>')).toMatchObject({passed:false});expect(await mark(3,0,'<h1>TaskHub</h1><p>Tasks</p><ul><li>A</li><li>B</li><li>C</li><li>D</li></ul><label>Task</label><input><button>Add</button>')).toMatchObject({passed:true,score:100});expect(await mark(1,1)).toMatchObject({passed:false});expect((await db.query('select completed from public.learning_progress where step=1')).rows).toEqual([{completed:true}])})
it('isolates results and requires instructor MFA',async()=>{await actor(paid);expect((await db.query('select * from public.learning_progress')).rows).toHaveLength(0);await actor(staff);expect((await db.query('select * from public.learning_progress')).rows).toHaveLength(0);await actor(staff,'aal2');expect((await db.query('select * from public.learning_progress')).rows).toHaveLength(3)})
it('isolates meeting audiences and rejects unsafe links',async()=>{await actor(staff,'aal2');await db.query("insert into public.live_classes(programme,title,starts_at,duration,join_url) values('free','Group class',now(),60,'https://meet.google.com/abc-defg-hij')");await db.query("insert into public.live_classes(programme,learner_user_id,title,starts_at,duration,join_url) values('private',$1,'Private class',now(),60,'https://meet.google.com/xyz-abcd-efg')",[paid]);await expect(db.query("insert into public.live_classes(programme,title,starts_at,duration,join_url) values('free','Bad URL',now(),60,'https://meet.google.com.evil.test/abc-defg-hij')")).rejects.toThrow();await actor(free);expect((await db.query('select title from public.live_classes')).rows).toEqual([{title:'Group class'}]);await expect(db.query("insert into public.live_classes(programme,title,starts_at,duration,join_url) values('free','Bad class',now(),60,'https://meet.google.com/abc-defg-hij')")).rejects.toThrow();await actor(paid);expect((await db.query('select title from public.live_classes')).rows).toEqual([{title:'Private class'}]);await actor(other);expect((await db.query('select title from public.live_classes')).rows).toHaveLength(0);await actor(pending);expect((await db.query('select title from public.live_classes')).rows).toHaveLength(0)})
it('enforces MFA and membership for class creation even through direct database access',async()=>{
 const sql="insert into public.live_classes(programme,title,starts_at,duration,join_url) values('free','MFA check',now(),60,'https://meet.google.com/abc-defg-hij')"
 await actor(staff,'aal1');await expect(db.query(sql)).rejects.toThrow()
 await actor(free,'aal2');await expect(db.query(sql)).rejects.toThrow()
 await actor(staff,'aal2');await expect(db.query(sql)).resolves.toBeDefined()
})
it('cannot cancel classes without both instructor membership and AAL2',async()=>{
 await actor(staff,'aal2');const row=(await db.query<{id:string}>("select id from public.live_classes where title='MFA check'")).rows[0]
 await actor(staff,'aal1');await db.query("update public.live_classes set status='cancelled' where id=$1",[row.id])
 await actor(free,'aal2');await db.query("update public.live_classes set status='cancelled' where id=$1",[row.id])
 await actor(staff,'aal2');expect((await db.query('select status from public.live_classes where id=$1',[row.id])).rows).toEqual([{status:'scheduled'}])
 await db.query("update public.live_classes set status='cancelled' where id=$1",[row.id])
 expect((await db.query('select status from public.live_classes where id=$1',[row.id])).rows).toEqual([{status:'cancelled'}])
})
