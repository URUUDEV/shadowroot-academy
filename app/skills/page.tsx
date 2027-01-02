export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {SkillEvidence} from '@/components/skill-evidence'
import Link from 'next/link'
export default async function Skills(){
 const {db,user,enrollment}=await requireLearner()
 const [progress,assessment]=await Promise.all([db.from('learning_progress').select('step,completed,score,attempts').eq('user_id',user.id),db.from('week_one_reviews').select('score,mastered,safety_ok').eq('user_id',user.id).maybeSingle()])
 return <Shell title="My skills" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">Week 01 · Skill development</div><h1>My skills</h1><p>See which foundation missions have been passed, what to practise next, and whether your instructor has verified mastery.</p></div>{progress.error||assessment.error?<Notice error text="Your official evidence could not be loaded. Refresh before using this report."/>:<section className="card"><SkillEvidence rows={progress.data||[]} assessment={assessment.data} learner/></section>}<div className="actions"><Link className="primary" href="/lab">Return to coding workspace</Link><a className="outline" href="/documents/progress">Progress PDF ↓</a><Link className="outline" href="/reports">Weekly reports</Link><Link className="outline" href="/tutor">Get guided help</Link></div></Shell>
}
