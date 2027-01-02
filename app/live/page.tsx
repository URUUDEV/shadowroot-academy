export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import Link from 'next/link'
import {upcomingClasses,catClassTime} from '@/lib/upcoming-classes'
export default async function Live(){
 const {db,enrollment}=await requireLearner()
 const {data,error}=await db.from('live_classes').select('id,title,starts_at,duration,join_url,shared_orientation,status').eq('status','scheduled').order('starts_at')
 const upcoming=upcomingClasses(data||[])
 return <Shell title="Live classes" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">{enrollment.programme==='private'?'Individual mentorship':'Free cohort'}</div><h1>Your live classes</h1><p>Join your instructor on Google Meet. Times are Central Africa Time (CAT). Use guardian-approved arrangements for minors.</p><Link className="outline" href="/attendance">My attendance record</Link></div>{error?<Notice error text="Class scheduling is not available yet."/>:upcoming.length===0?<div className="card"><h2>No upcoming classes</h2><p>Your instructor will publish the meeting here when scheduled.</p></div>:upcoming.map(c=><article className="card class-card" key={c.id}><div className="sectionhead"><h2>{c.title}</h2><span className="badge">{c.shared_orientation?'Shared orientation':'Google Meet'}</span></div><p>{catClassTime(c.starts_at)} · {c.duration} minutes</p><div className="actions"><a className="primary" href={c.join_url} target="_blank" rel="noopener noreferrer">Join class ↗</a>{!c.shared_orientation&&<Link className="outline" href={'/live/'+c.id}>Open live classroom</Link>}</div></article>)}<div className="callout">Keep meeting links private. Do not record or share personal details. The instructor controls meeting admission.</div></Shell>
}
