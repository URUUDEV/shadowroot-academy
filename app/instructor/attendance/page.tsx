export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {eligibleForClass,statuses} from '@/lib/learner-operations'
import {catClassTime} from '@/lib/upcoming-classes'
import {recordAttendance} from '@/app/start/actions'
import Link from 'next/link'
export default async function Attendance({searchParams}:{searchParams:Promise<{class?:string,message?:string}>}){
 const {db}=await requireInstructor('/instructor/attendance'),q=await searchParams
 const [classes,learners,records]=await Promise.all([db.from('live_classes').select('id,title,programme,learner_user_id,shared_orientation,starts_at,duration,status').eq('status','scheduled').order('starts_at',{ascending:false}),db.from('enrollments').select('user_id,learner_code,programme,active,cohort,created_at').eq('active',true),db.from('class_attendance').select('class_id,user_id,status')])
 const list=classes.data||[],c=list.find(c=>c.id===q.class)||list.find(c=>Date.parse(c.starts_at)<=Date.now()+900000)||list.at(-1)
 const roster=c?(learners.data||[]).filter(e=>eligibleForClass(c,e)):[]
 const open=!!c&&Date.parse(c.starts_at)<=Date.now()+900000
 return <Shell title="Attendance register" instructor><div className="lessonhead"><h1>Attendance register</h1><p>Mark verified attendance after observing participation. Never mark everyone present automatically. Attendance opens 15 minutes before a scheduled session.</p></div>{q.message&&<Notice error={q.message!=='saved'} text={q.message==='saved'?'Attendance recorded.':'Could not record attendance. Check class time and learner eligibility.'}/>}
 {classes.error||learners.error||records.error?<Notice error text="Attendance data is unavailable."/>:<div className="teaching-layout"><aside className="card"><h2>Sessions</h2>{list.map(x=><Link key={x.id} className={'chat-room '+(c?.id===x.id?'selected':'')} href={'/instructor/attendance?class='+x.id}><strong>{x.title}</strong><small>{catClassTime(x.starts_at)}</small></Link>)}</aside><section className="card"><h2>{c?.title||'No scheduled classes'}</h2>{c&&<><p>{catClassTime(c.starts_at)} · {roster.length} eligible learners · {roster.filter(e=>records.data?.some(r=>r.user_id===e.user_id&&r.class_id===c.id)).length} recorded</p>{!open&&<Notice text="Attendance is not open yet."/>}{roster.map(e=>{const r=records.data?.find(x=>x.class_id===c.id&&x.user_id===e.user_id);return <div className="course-week" key={e.user_id}><div><h3>{e.learner_code}</h3><small>{e.programme} · {r?.status||'Not recorded'}</small></div><form className="attendance-form" action={recordAttendance}><input type="hidden" name="class_id" value={c.id}/><input type="hidden" name="user_id" value={e.user_id}/><select aria-label={'Attendance status for '+e.learner_code} name="status" defaultValue={r?.status||''} required disabled={!open}><option value="" disabled>Select status</option>{statuses.map(s=><option key={s}>{s}</option>)}</select><button className="primary" disabled={!open}>Save</button></form></div>})}{!roster.length&&<p>No eligible learners.</p>}</>}</section></div>}</Shell>
}
