export const dynamic='force-dynamic'
import Link from 'next/link'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {TutorCoach} from '@/components/tutor-coach'
import {recommendedMission,tutorConfigured} from '@/lib/tutor'
import {missions} from '@/lib/curriculum'
export default async function Tutor(){
 const {db,user,enrollment}=await requireLearner()
 const [progress,application]=await Promise.all([db.from('learning_progress').select('step,completed,attempts,score').eq('user_id',user.id),db.from('applications').select('age_band,status').eq('user_id',user.id).maybeSingle()])
 if(progress.error)return <Shell title="Learning tutor" programme={enrollment.programme}><Notice error text="Could not verify your unlocked missions. Refresh before using the tutor."/></Shell>
 const rec=recommendedMission(progress.data||[]),external=tutorConfigured(process.env)&&!application.error&&application.data?.age_band==='adult'&&application.data?.status==='approved'
 return <Shell title="ROOT tutor" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">Learn by doing</div><h1>ROOT learning tutor</h1><p>Get explanations and practical hints while maintaining your independent work. These suggestions do not change scores, unlock lessons or certify mastery.</p></div><div className="card course-alert"><div><div className="eyebrow">Recommended next</div><h2>{rec.title}</h2><p>{rec.detail}</p></div><Link className="primary" href={rec.finished?'/learn':'/lab?step='+rec.step}>Continue learning ↗</Link></div><TutorCoach key={rec.step} step={rec.step} initialTopic={rec.topic} externalEnabled={external}/><section className="card formsection"><h2>Review unlocked missions</h2><p>Review earlier missions for extra practice.</p><div className="actions">{missions.slice(0,rec.step).map((m,i)=><Link className="outline" key={m.id} href={'/lab?step='+(i+1)}>{m.stage} ↗</Link>)}</div></section><p className="minorwarning">Use fictional examples only. If you need individual help, contact your instructor through the Academy’s approved channels.</p></Shell>
}
