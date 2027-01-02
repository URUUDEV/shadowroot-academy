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
export default async function Lab({searchParams}:{searchParams:Promise<{mission?:string,step?:string,message?:string}>}){
 const {db,user,enrollment}=await requireLearner(),q=await searchParams
 const {data,error}=await db.from('learning_progress').select('*').eq('user_id',user.id)
 if(error)return <Shell title="Coding workspace" programme={enrollment.programme}><Notice error text="Official progress is not available yet. Contact your instructor."/><Link className="outline" href="/demo/index.html">Unmarked public practice</Link></Shell>
 const rows=(data||[]) as Progress[],next=nextStep(rows),requested=q.step?Number(q.step):q.mission?missions.findIndex(m=>m.id===q.mission)+1:Math.min(next,6)
 if(!Number.isInteger(requested)||requested<1||requested>Math.min(next,6))redirect('/lab?step='+Math.min(next,6)+'&message=locked')
 const {data:application}=tutorConfigured(process.env)?await db.from('applications').select('age_band,status').eq('user_id',user.id).maybeSingle():{data:null};const m=missions[requested-1],a=activities[requested-1],r=rows.find(x=>x.step===requested)
 return <Shell title="Coding workspace" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">Week 01 · Mission {requested} of 6</div><h1>{m.title}</h1><p>{a.intro}</p><div className="stagebar">{missions.map((x,i)=><span key={x.id} className={i+1===requested?'current':''}>{rows.some(r=>r.step===i+1&&r.completed)?'✓ ':i+1>next?'Locked · ':''}{x.stage}</span>)}</div></div>
 {q.message==='locked'&&<Notice text="Complete the previous mission first."/>}{q.message==='mark-failed'&&<Notice error text="Your submission wasn't saved. Retry or contact your instructor."/>}{q.message==='invalid'&&<Notice error text="Please complete all required fields."/>}
 {r&&<section className="card mastery-result"><div className="sectionhead" style={{marginTop:0}}><h2>{r.completed?'Mission passed':'Keep improving'}</h2><strong className="score">{r.score}%</strong></div><div className="bar"><span style={{width:r.score+'%'}}/></div><ul className="check-results">{Object.entries(r.checks).map(([key,ok])=><li key={key}>{ok?'✓':'○'} {key}</li>)}</ul><p>{r.attempts} attempt(s). {r.completed?'Your next mission is unlocked.':'All required checks must pass. Fix the missing requirements and try again.'}</p>{r.completed&&<div className="actions"><Link className="primary" href={requested===6?'/workspace':'/lab?step='+(requested+1)}>{requested===6?'View progress':'Next mission →'}</Link><a className="outline" href="/documents/progress">Download progress PDF</a></div>}</section>}
 <MissionGuide step={requested}/>
 <TutorCoach key={'tutor-'+requested} step={requested} externalEnabled={tutorConfigured(process.env)&&application?.age_band==='adult'&&application?.status==='approved'}/>
 <KnowledgePractice key={requested} step={requested}/>
 <form className="card formsection" action={markLearningTask}><h2>Demonstrate your understanding</h2><p>Complete the task, then explain your choices in your own words. Your official result is saved after submission.</p><input type="hidden" name="step" value={requested}/>{requested===3?<><input type="hidden" name="answer" value="0"/><MasteryEditor initial={r?.code||''}/></>:<><input type="hidden" name="code" value=""/><fieldset><legend>{a.question}</legend><div className="choices">{a.choices.map((choice,i)=><label className="choice mastery-choice" key={choice}><input type="radio" name="answer" value={i+1} required/>{choice}</label>)}</div></fieldset></>}
 <label htmlFor="reflection">{a.prompt}</label><textarea name="reflection" id="reflection" required minLength={20} maxLength={1500} defaultValue={r?.reflection||''} placeholder="Use your own words. Fictional data only."/><p className="minorwarning">Automatic checks measure basic structure and completion, not full correctness or understanding. Your instructor can review your explanation.</p><div className="actions"><button className="primary" disabled={!!r?.completed}>{r?.completed?'Passed and saved':'Check & submit mission'}</button><Link href="/learn" className="outline">All missions</Link></div></form></Shell>
}
