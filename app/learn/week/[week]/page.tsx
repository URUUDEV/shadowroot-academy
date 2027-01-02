export const dynamic='force-dynamic'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {validWeek,type CourseLesson,type CourseAttempt} from '@/lib/course-publishing'
import {submitCourse} from '@/app/instructor/lessons/actions'
import {FrontendEvidence} from '@/components/frontend-evidence'
import {ProjectSecurityChecklist} from '@/components/project-security-checklist'
import {WeekTwoChecks} from '@/components/week-two-checks'
import {FrontendLab} from '@/components/frontend-lab'
import {EvidenceEditor} from '@/components/source-editor'
import {LessonFlow} from '@/components/lesson-flow'
import {LessonSubmitButton} from '@/components/lesson-submit-button'
import {initialLessonPhase} from '@/lib/lesson-flow'
import {Icon} from '@/components/icon'
export default async function Week({params,searchParams}:{params:Promise<{week:string}>;searchParams:Promise<{message?:string}>}){
 const {db,user,enrollment}=await requireLearner(),week=validWeek((await params).week),{message}=await searchParams
 if(week===null)notFound()
 const {data,error}=await db.from('course_lessons').select('*').eq('week',week).not('published_at','is',null).maybeSingle()
 if(error||!data)return <Shell title="Learning path" programme={enrollment.programme}><Notice error={!!error} text={error?'Lesson access is unavailable. Contact your instructor.':'This lesson is not available yet. Complete earlier work and wait for instructor release.'}/><Link className="outline" href="/learn">Return to course roadmap</Link></Shell>
 const lesson=data as CourseLesson
 const {data:raw,error:attemptError}=await db.from('course_attempts').select('*').eq('user_id',user.id).eq('week',week).maybeSingle(),attempt=raw as CourseAttempt|null
 return <Shell title={'Week '+week} programme={enrollment.programme}><div className="lesson-workspace"><Link href="/learn" className="lesson-back"><Icon name="book" size={17}/> Learning path <Icon name="chevron" size={14}/> Week {week}</Link><div className="lesson-workspace-hero"><div><div className="eyebrow">Week {String(week).padStart(2,'0')} · Guided practical</div><h1>{lesson.title}</h1><p>Understand the concept, practise safely and submit your project evidence.</p></div><div className="lesson-overall"><small>Official result</small><strong>{attemptError?'Unavailable':attempt?attempt.score+'%':'Not started'}</strong><small>{attempt?.completed?'Passed':attempt?'Retry available':'Awaiting submission'}</small></div></div>
 <LessonFlow key={week+':'+(attempt?.attempts??0)+':'+(message||'')} initial={initialLessonPhase(!!attempt,message)} learn={
 <div className="card"><h2>Understand the concept</h2><div className="lesson-text">{lesson.lesson}</div><div className="callout"><b>Secure by design</b><p>{lesson.security}</p></div></div>} practice={<>
 {week===2&&<WeekTwoChecks/>}
 {week===3&&<ProjectSecurityChecklist practice/>}
 <div className="card formsection"><h2>Apply what you learned</h2><div className="lesson-text">{lesson.task}</div><div className="actions"><Link className="outline" href="/github-guide"><Icon name="git" size={17}/> GitHub guide</Link><Link className="outline" href="/resources">Resources</Link></div></div></>} submit={<>
 {attemptError?<Notice error text="Unable to verify your submission. Refresh before trying again."/>:<>{message==='failed'&&<Notice error text="Unable to save this submission. Check access and try again."/>}{message==='invalid'&&<Notice error text="Complete each required field before submitting."/>}
 {attempt&&<div className="card formsection mastery-result"><div className="sectionhead" style={{marginTop:0}}><h2>{attempt.completed?'Task passed':'Improve and retry'}</h2><strong className="score">{attempt.score}%</strong></div><div className="bar"><span style={{width:attempt.score+'%'}}/></div><ul className="check-results">{Object.entries(attempt.checks).map(([k,v])=><li key={k}>{v?'✓':'○'} {k}</li>)}</ul><p>Attempt {attempt.attempts}. {attempt.completed?'The next week opens when your instructor releases it.':'All three submission checks must pass.'}</p>{attempt.feedback&&<div className="callout"><b>Instructor feedback</b><p className="lesson-text">{attempt.feedback}</p></div>}{attempt.completed&&<div className="actions"><Link className="primary" href="/learn">Continue learning</Link><a className="outline" href="/documents/progress">Progress PDF ↓</a></div>}</div>}
 {!attempt?.completed?<form className="card formsection" action={submitCourse}><input type="hidden" name="week" value={week}/><h2>Submit your assignment</h2><fieldset><legend>{lesson.question}</legend><div className="choices">{lesson.choices.map((c,i)=><label className="choice mastery-choice" key={i}><input type="radio" name="answer" value={i+1} required/>{c}</label>)}</div></fieldset><label htmlFor="reflection">Your explanation (at least 30 characters)</label><textarea id="reflection" name="reflection" defaultValue={attempt?.reflection||''} minLength={30} maxLength={1500} required/>{week!==2&&<label htmlFor="evidence">Project code and test evidence (at least 40 characters)</label>}{week===2?<FrontendLab initial={attempt?.evidence||''}/>:<EvidenceEditor initial={attempt?.evidence||''}/>}<p>Automatic marking checks your quiz and the presence of evidence and reflection; it does not prove code correctness. Your instructor can review your work. The Week 2 interactive preview simulates restricted syntax and does not execute arbitrary student code.</p><div className="actions"><LessonSubmitButton/><Link className="outline" href="/github-guide">GitHub guide</Link></div></form>:<details className="card formsection"><summary>Review your saved assignment</summary><p>{attempt.reflection}</p>{week===2?<FrontendEvidence evidence={attempt.evidence}/>:<pre className="guide-code">{attempt.evidence}</pre>}</details>}</>}
 </>}/></div></Shell>
}
