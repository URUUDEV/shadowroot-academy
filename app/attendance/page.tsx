export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {catClassTime} from '@/lib/upcoming-classes'
import Link from 'next/link'
export default async function Attendance(){
 const {db,user,enrollment}=await requireLearner()
 const [records,classes]=await Promise.all([db.from('class_attendance').select('class_id,status,updated_at').eq('user_id',user.id).order('updated_at',{ascending:false}),db.from('live_classes').select('id,title,starts_at')])
 return <Shell title="My attendance" programme={enrollment.programme}><div className="lessonhead"><h1>My attendance</h1><p>Only the instructor can record attendance. Joining a meeting link alone does not confirm participation.</p><Link className="outline" href="/live">View live classes</Link></div>{records.error||classes.error?<Notice error text="Unable to load attendance."/>:<section className="card">{records.data?.map(r=>{const c=classes.data?.find(c=>c.id===r.class_id);return <div className="course-week" key={r.class_id}><div><h3>{c?.title||'Recorded class'}</h3>{c&&<small>{catClassTime(c.starts_at)}</small>}</div><span className="badge">{r.status}</span></div>})}{!records.data?.length&&<p>No attendance records yet.</p>}</section>}</Shell>
}
