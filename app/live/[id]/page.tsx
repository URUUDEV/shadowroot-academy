export const dynamic='force-dynamic'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {z} from 'zod'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {ClassroomRefresh} from '@/components/classroom-refresh'
import {classroomActivity,classroomOpen,type Round} from '@/lib/live-classroom'
import {catClassTime} from '@/lib/upcoming-classes'
import {answerRound} from '@/app/instructor/classroom/actions'
export default async function LiveRoom({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{message?:string}>}){
 const {db,user,enrollment}=await requireLearner(),{id}=await params,{message}=await searchParams
 if(!z.string().uuid().safeParse(id).success)notFound()
 const {data:c,error}=await db.from('live_classes').select('id,title,starts_at,duration,status,shared_orientation,join_url').eq('id',id).eq('status','scheduled').eq('shared_orientation',false).maybeSingle()
 if(error||!c)return <Shell title="Classroom" programme={enrollment.programme}><Notice error text="This classroom is not available to your account."/><Link className="outline" href="/live">Return to my classes</Link></Shell>
 const {data:rounds,error:roundError}=await db.from('classroom_rounds').select('id,class_id,stage,opened_at,closed_at').eq('class_id',id).order('opened_at',{ascending:false}).limit(50)
 const history=(rounds||[]) as Round[],round=history.find(r=>r.closed_at===null)||history[0]
 const {data:answer,error:answerError}=round?await db.from('classroom_answers').select('choice,confidence').eq('round_id',round.id).eq('user_id',user.id).maybeSingle():{data:null,error:null}
 const activity=round?classroomActivity(round.stage):undefined,open=classroomOpen(c),accepting=open&&round&&!round.closed_at
 return <Shell title="Live classroom" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">{enrollment.programme==='private'?'Private mentorship':'Free cohort'} · Guided classroom</div><h1>{c.title}</h1><p>{catClassTime(c.starts_at)} · {c.duration} minutes</p><div className="actions"><a className="primary" href={c.join_url} target="_blank" rel="noopener noreferrer">Join Google Meet</a><Link className="outline" href="/lab" target="_blank">Open coding workspace</Link><Link className="outline" href="/live">My classes</Link></div></div>
 {message==='failed'&&<Notice error text="Your answer could not be recorded. The activity may have closed or changed. Refresh and check the current activity."/>}
 <ClassroomRefresh enabled={open}/>{roundError||answerError?<Notice error text="Unable to verify classroom data. Refresh before answering."/>:!round||!activity?<section className="card"><h2>{open?'Waiting for your instructor':'Classroom not open yet'}</h2><p>Your instructor will publish an activity during the scheduled class. Keep Meet open and prepare your fictional coding project.</p></section>:<section className="card formsection" key={round.id}><div className="sectionhead"><h2>{activity.title}</h2><span className="badge">{accepting?'Activity '+round.stage+' · Open':'Activity closed'}</span></div><p>{activity.task}</p><h3>{activity.question}</h3>
 {answer?<><p><b>Your saved answer:</b> {activity.options[answer.choice-1]}</p><p>{answer.confidence==='need_help'?'You asked the instructor for help.':'You marked yourself ready.'}</p><Notice text="Response recorded privately. Wait for your instructor to continue."/></>:accepting?<form action={answerRound}><input type="hidden" name="class_id" value={c.id}/><input type="hidden" name="round_id" value={round.id}/><fieldset><legend>Choose one answer</legend><div className="choices">{activity.options.map((o,i)=><label className="choice" key={o}><input type="radio" name="choice" value={i+1} required/>{o}</label>)}</div></fieldset><fieldset><legend>How confident are you?</legend><label className="choice"><input type="radio" name="confidence" value="ready" required/>I can explain my answer</label><label className="choice"><input type="radio" name="confidence" value="need_help" required/>I need help understanding</label></fieldset><button className="primary">Send my response</button></form>:<p>This activity is no longer accepting responses.</p>}
 {!accepting&&<div className="callout"><b>Review the concept</b><p>{activity.explanation}</p></div>}</section>}
 <p className="minorwarning">Your response is visible only to you and your verified instructor. These activities do not mark attendance, change official grades or unlock lessons.</p></Shell>
}
