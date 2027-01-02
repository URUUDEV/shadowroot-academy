export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {classroomSnapshot,orientationLabels} from '@/lib/classroom-readiness'
import {catClassTime} from '@/lib/upcoming-classes'
import {checklist} from '@/lib/learner-operations'
import Link from 'next/link'
export default async function Operations({searchParams}:{searchParams:Promise<{programme?:string;view?:string}>}){
 const {db}=await requireInstructor('/instructor/operations'),q=await searchParams
 const track=q.programme==='private'||q.programme==='free'?q.programme:'all',follow=q.view==='followup'
 const [learners,checks,progress,reviews,attendance,classes,reports,applications,plans]=await Promise.all([
 db.from('enrollments').select('user_id,learner_code,programme,active,cohort,created_at').eq('active',true).eq('cohort','C01').order('learner_code'),
 db.from('learner_checklist').select('user_id,item,completed').eq('completed',true),
 db.from('learning_progress').select('user_id,step,completed').eq('completed',true),
 db.from('week_one_reviews').select('user_id,mastered'),
 db.from('class_attendance').select('class_id,user_id,status'),
 db.from('live_classes').select('id,title,programme,learner_user_id,shared_orientation,starts_at,duration,status').eq('status','scheduled'),
 db.from('chat_reports').select('id',{count:'exact',head:true}).is('resolved_at',null),
 db.from('applications').select('id',{count:'exact',head:true}).in('status',['pending','needs_info']),
 db.from('private_learning_plans').select('user_id')
 ])
 const failed=[learners,checks,progress,reviews,attendance,classes,reports,applications,plans].some(x=>x.error)
 const rows=classroomSnapshot({learners:learners.data||[],checks:checks.data||[],progress:progress.data||[],reviews:reviews.data||[],attendance:attendance.data||[],classes:classes.data||[],plans:plans.data||[]})
 const filtered=rows.filter(r=>track==='all'||r.programme===track)
 const needs=(r:typeof rows[number])=>r.ready.length<checklist.length||r.reviewDue||r.mastered===false||r.missingAttendance.length>0||r.orientation==='missed'||r.orientation==='joined-later'||r.privatePlanNeeded||r.privateSessionNeeded
 const visible=filtered.filter(r=>!follow||needs(r))
 const path=(programme:string,view:boolean)=>'/instructor/operations?programme='+programme+(view?'&view=followup':'')
 const tasks=[
 {title:'Incomplete readiness',count:filtered.filter(r=>r.ready.length<checklist.length).length,href:'#learners'},
 {title:'Attendance records missing',count:filtered.reduce((n,r)=>n+r.missingAttendance.length,0),href:'/instructor/attendance'},
 {title:'Week 1 assessments due',count:filtered.filter(r=>r.reviewDue).length,href:'/instructor/reviews'},
 {title:'Private plans to assign',count:filtered.filter(r=>r.privatePlanNeeded).length,href:'/instructor/plans'},
 {title:'Private sessions to arrange',count:filtered.filter(r=>r.privateSessionNeeded).length,href:'/instructor/classes'}
 ]
 return <Shell title="Classroom readiness" instructor><div className="lessonhead"><div className="eyebrow">Cohort 01 · Instructor only</div><h1>Classroom readiness</h1><p>Work through the follow-up queue before teaching. Readiness is self-confirmed; missed attendance requires instructor verification. No reminders or assessments are sent automatically.</p><div className="actions"><Link className="primary" href="/instructor/delivery">Teaching console</Link><Link className="outline" href="/instructor/classes">Class schedule</Link><Link className="outline" href="/instructor/materials">Lesson scripts</Link></div></div>
 {failed?<Notice error text="Some classroom records could not be verified. Refresh before acting; no incomplete data is shown as a zero count."/>:<>
 <div className="workspace-tabs" aria-label="Filter programme">{[['all','All learners'],['free','Free cohort'],['private','Private mentorship']].map(([v,label])=><Link key={v} className={track===v?'soft':'outline'} href={path(v,follow)}>{label}</Link>)}</div>
 <div className="resource-grid">{tasks.map(t=><article className="card" key={t.title}><h2>{t.title}</h2><div className="stat-num">{t.count}</div><Link className="outline" href={t.href}>Review</Link></article>)}</div>
 <section id="learners" className="card formsection"><div className="sectionhead"><h2>Learner follow-up</h2><span className="badge">{visible.length} of {filtered.length}</span></div><div className="workspace-tabs"><Link className={follow?'soft':'outline'} href={path(track,true)}>Needs follow-up</Link><Link className={!follow?'soft':'outline'} href={path(track,false)}>All in programme</Link></div>
 {visible.map(r=><article className="card class-card" key={r.user_id}><div className="sectionhead"><h3>{r.learner_code}</h3><span className="badge">{r.programme==='private'?'Private mentorship':'Free cohort'}</span></div><p>{r.ready.length}/5 readiness checks · {r.missions.length}/6 missions · {orientationLabels[r.orientation]}</p>
 <div className="bar"><span style={{width:r.ready.length*20+'%'}}/></div>
 {r.ready.length<checklist.length&&<p><b>Still to confirm:</b> {checklist.filter(c=>!r.ready.includes(c.key)).map(c=>c.title).join('; ')}. Ask the learner to complete Getting Started.</p>}
 {(r.orientation==='missed'||r.orientation==='joined-later')&&<p>Share the <a className="linktext" href="/resources/orientation-catch-up.pdf" target="_blank" rel="noreferrer">orientation catch-up guide</a>. Reading it does not change attendance.</p>}
 {r.orientation==='unrecorded'&&<p>Orientation attendance is not recorded. Verify before choosing a status.</p>}
 {r.missingAttendance.map(c=><p key={c.id}><Link className="linktext" href={'/instructor/attendance?class='+c.id}>Record {c.title} attendance</Link></p>)}
 <p>{r.nextClass?'Next class: '+catClassTime(r.nextClass.starts_at):'No upcoming programme session scheduled'}</p>
 <p>{r.reviewDue?'Week 1 missions complete — review evidence.':r.reviewed?r.mastered?'Mastery demonstrated in instructor review':'Review recorded — further practice needed':'Week 1 assessment not yet recorded.'}</p>
 <div className="actions"><Link className="outline" href={'/instructor/mastery#learner-'+r.user_id}>View mission evidence</Link>{r.reviewDue||r.reviewed?<Link className="outline" href={'/instructor/reviews#learner-'+r.user_id}>Review assessment</Link>:null}
 {r.programme==='private'&&<><Link className={r.privatePlanNeeded?'primary':'outline'} href={'/instructor/plans#learner-'+r.user_id}>{r.privatePlanNeeded?'Assign plan':'View plan'}</Link><Link className={r.privateSessionNeeded?'primary':'outline'} href={'/instructor/classes?learner='+r.user_id}>{r.privateSessionNeeded?'Schedule private session':'Manage sessions'}</Link></>}</div></article>)}
 {!visible.length&&<p>{follow?'No follow-up items in this selection.':'No active Cohort 01 learners in this selection.'}</p>}</section>
 <div className="resource-grid formsection"><article className="card"><h2>Admissions awaiting action</h2><div className="stat-num">{applications.count??0}</div><Link className="outline" href="/instructor?view=admissions">Review applications</Link></article><article className="card"><h2>Open safety reports</h2><div className="stat-num">{reports.count??0}</div><Link className="outline" href="/instructor/chat">Review reports</Link></article></div></>}</Shell>
}
