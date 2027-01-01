export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {badges,checklist} from '@/lib/learner-operations'
import {setChecklist} from './actions'
import Link from 'next/link'
export default async function Start({searchParams}:{searchParams:Promise<{message?:string}>}){
 const {db,user,enrollment}=await requireLearner(),{message}=await searchParams
 const [checks,progress,practice,attendance]=await Promise.all([db.from('learner_checklist').select('item,completed').eq('user_id',user.id),db.from('learning_progress').select('step,completed').eq('user_id',user.id).eq('completed',true),db.from('daily_practice').select('practice_date',{count:'exact',head:true}).eq('user_id',user.id),db.from('class_attendance').select('class_id',{count:'exact',head:true}).eq('user_id',user.id).in('status',['present','late'])])
 const ready=checks.data?.filter(c=>c.completed).length||0
 const earned=badges({ready,missions:progress.data?.length||0,practice:practice.count||0,attended:attendance.count||0})
 const failed=checks.error||progress.error||practice.error||attendance.error
 return <Shell title="Getting started" programme={enrollment.programme}><div className="lessonhead"><h1>Getting started</h1><p>Prepare for your classes. These self-confirmed checks help you get ready; they do not replace guardian approval or official assessments.</p></div>{message&&<Notice error={message!=='saved'} text={message==='saved'?'Checklist updated.':'Unable to update checklist.'}/>}
 <section className="card"><div className="sectionhead"><h2>Readiness checklist</h2><span className="badge">{checks.error?'Unavailable':ready+'/5 complete'}</span></div><div className="bar"><span style={{width:ready*20+'%'}}/></div>{checks.error?<Notice error text="Unable to load checklist."/>:checklist.map(c=>{const complete=checks.data?.some(v=>v.item===c.key&&v.completed);return <div key={c.key} className="course-week"><div><h3>{complete?'✓ ':''}{c.title}</h3><p>{c.detail}</p><Link className="linktext" href={c.href}>Open ↗</Link></div><form action={setChecklist}><input type="hidden" name="item" value={c.key}/><input type="hidden" name="completed" value={complete?'false':'true'}/><button className="outline">{complete?'Undo':'Mark ready'}</button></form></div>})}</section>
 <section className="card formsection"><h2>Your achievements</h2><p>Milestone indicators, not professional qualifications or certificate eligibility.</p>{failed?<Notice error text="Some achievement data could not be checked."/>:<div className="resource-grid">{earned.map(b=><article className="achievement" key={b.title}><span className="badge">{b.earned?'Earned':'Not earned yet'}</span><h3>{b.title}</h3><p>{b.detail}</p></article>)}</div>}<div className="actions"><Link className="primary" href="/challenges">Today's coding challenge</Link><Link className="outline" href="/attendance">My attendance</Link></div></section></Shell>
}
