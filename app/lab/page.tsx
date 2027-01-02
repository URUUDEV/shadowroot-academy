export const dynamic='force-dynamic'
import Link from 'next/link'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {missions} from '@/lib/curriculum'
import {activities,nextStep,type Progress} from '@/lib/mastery'
import {MasteryEditor} from '@/components/mastery-editor'
import {KnowledgePractice} from '@/components/knowledge-practice'
import {TutorCoach} from '@/components/tutor-coach'
import {tutorConfigured} from '@/lib/tutor'
import {MissionGuide} from '@/components/mission-guide'
import {markLearningTask} from '@/app/actions'
import {redirect} from 'next/navigation'
import {LessonFlow} from '@/components/lesson-flow'
import {LessonSubmitButton} from '@/components/lesson-submit-button'
import {initialLessonPhase} from '@/lib/lesson-flow'
import {Icon} from '@/components/icon'
import {RequestSimulator} from '@/components/request-simulator'
export default async function Lab({searchParams}:{searchParams:Promise<{mission?:string,step?:string,message?:string}>}){
 const {db,user,enrollment}=await requireLearner(),q=await searchParams
 const {data,error}=await db.from('learning_progress').select('*').eq('user_id',user.id)
 if(error)return <Shell title="Coding workspace" programme={enrollment.programme}><Notice error text="Official progress is not available yet. Contact your instructor."/><Link className="outline" href="/demo/index.html">Unmarked public practice</Link></Shell>
 const rows=(data||[]) as Progress[],next=nextStep(rows),requested=q.step?Number(q.step):q.mission?missions.findIndex(m=>m.id===q.mission)+1:Math.min(next,6)
 if(!Number.isInteger(requested)||requested<1||requested>Math.min(next,6))redirect('/lab?step='+Math.min(next,6)+'&message=locked')
 const {data:application}=tutorConfigured(process.env)?await db.from('applications').select('age_band,status').eq('user_id',user.id).maybeSingle():{data:null};const m=missions[requested-1],a=activities[requested-1],r=rows.find(x=>x.step===requested)
 const passed=rows.filter(x=>x.completed).length
 return <Shell title="Coding workspace" programme={enrollment.programme}>
 <div className="lesson-workspace">
  <Link href="/learn" className="lesson-back"><Icon name="book" size={17}/> Learning path <Icon name="chevron" size={14}/> Week 1</Link>
  <div className="lesson-workspace-hero"><div><div className="eyebrow">Week 01 · Mission {requested} of 6</div><h1>{m.title}</h1><p>{a.intro}</p><div className="lesson-meta"><span><Icon name="clock" size={16}/> {m.duration}</span><span><Icon name="target" size={16}/> {m.stage}</span><span><Icon name={r?.completed?'check':'code'} size={16}/> {r?.completed?'Passed':r?'Retry available':'Ready to learn'}</span></div></div><div className="lesson-overall"><small>Week 1 progress</small><strong>{passed}/6</strong><div className="bar" role="progressbar" aria-label="Week 1 missions passed" aria-valuenow={passed} aria-valuemax={6}><span style={{width:passed/6*100+'%'}}/></div></div></div>
  <nav className="lesson-mission-nav" aria-label="Week 1 missions">{missions.map((x,i)=>{const completed=rows.some(row=>row.step===i+1&&row.completed),locked=i+1>next,current=i+1===requested,copy=<><Icon name={completed?'check':locked?'lock':current?'code':'book'} size={17}/><span><small>Mission {i+1}</small><strong>{x.title}</strong></span></>;return locked?<span key={x.id} className="lesson-mission locked" aria-disabled="true">{copy}</span>:<Link key={x.id} className={'lesson-mission '+(current?'selected':'')} aria-current={current?'page':undefined} href={'/lab?step='+(i+1)}>{copy}</Link>})}</nav>
 {q.message==='locked'&&<Notice text="Complete the previous mission first."/>}
 <LessonFlow key={requested+':'+(r?.attempts??0)+':'+(q.message||'')} initial={initialLessonPhase(!!r,q.message)}
 learn={<MissionGuide step={requested}/>}
 practice={<>{(requested===2||requested===4)&&<RequestSimulator/>}<KnowledgePractice key={requested} step={requested}/><TutorCoach key={'tutor-'+requested} step={requested} externalEnabled={tutorConfigured(process.env)&&application?.age_band==='adult'&&application?.status==='approved'}/></>}
 submit={<>
 {q.message==='mark-failed'&&<Notice error text="Your submission wasn't saved. Retry or contact your instructor."/>}{q.message==='invalid'&&<Notice error text="Please complete all required fields."/>}
 {r&&<section className="card mastery-result"><div className="sectionhead" style={{marginTop:0}}><h2>{r.completed?'Mission passed':'Keep improving'}</h2><strong className="score">{r.score}%</strong></div><div className="bar"><span style={{width:r.score+'%'}}/></div><ul className="check-results">{Object.entries(r.checks).map(([key,ok])=><li key={key}>{ok?'✓':'○'} {key}</li>)}</ul><p>{r.attempts} attempt(s). {r.completed?'Your next mission is unlocked.':'All required checks must pass. Fix the missing requirements and try again.'}</p>{r.completed&&<div className="actions"><Link className="primary" href={requested===6?'/learn':'/lab?step='+(requested+1)}>{requested===6?'Return to learning path':'Next mission →'}</Link><a className="outline" href="/documents/progress">Download progress PDF</a></div>}</section>}
 <form className="card formsection lesson-assignment" action={markLearningTask}><h2>{r?.completed?'Review your completed task':'Demonstrate your understanding'}</h2><p>{r?.completed?'Your passed result is saved. Any edits here are practice only.':'Complete the task, then explain your choices in your own words. Your official result is saved after submission.'}</p><input type="hidden" name="step" value={requested}/>{requested===3?<><input type="hidden" name="answer" value="0"/><MasteryEditor initial={r?.code||''}/></>:r?.completed?<p className="callout">Your official question has already been passed.</p>:<><input type="hidden" name="code" value=""/><fieldset><legend>{a.question}</legend><div className="choices">{a.choices.map((choice,i)=><label className="choice mastery-choice" key={choice}><input type="radio" name="answer" value={i+1} required/>{choice}</label>)}</div></fieldset></>}
 <label htmlFor="reflection">{a.prompt}</label><textarea name="reflection" id="reflection" required minLength={20} maxLength={1500} readOnly={!!r?.completed} defaultValue={r?.reflection||''} placeholder="Use your own words. Fictional data only."/><p className="minorwarning">Automatic checks measure basic structure and completion, not full correctness or understanding. Your instructor can review your explanation.</p><div className="actions"><LessonSubmitButton completed={!!r?.completed} label="Check & submit mission"/><Link href="/github-guide" className="outline"><Icon name="git" size={17}/> GitHub guide</Link></div></form></>}/>
 </div></Shell>
}
