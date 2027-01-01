export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {SkillEvidence} from '@/components/skill-evidence'
import Link from 'next/link'
export default async function Skills(){
 const {db}=await requireInstructor('/instructor/skills')
 const [learners,progress,assessments]=await Promise.all([db.from('enrollments').select('user_id,learner_code,programme').eq('active',true).order('learner_code'),db.from('learning_progress').select('user_id,step,completed,score,attempts'),db.from('week_one_reviews').select('user_id,score,mastered,safety_ok')])
 return <Shell title="Learner skills" instructor><div className="lessonhead"><h1>Skills overview</h1><p>Use saved Week 1 mission evidence to identify who needs help. Instructor assessment remains separate from automatic marking.</p><div className="actions"><Link href="/instructor/mastery" className="outline">View submissions</Link><Link href="/instructor/reviews" className="primary">Record assessment</Link></div></div>{learners.error||progress.error||assessments.error?<Notice error text="Unable to verify learner records. Refresh before acting."/>:<>{(['free','private'] as const).map(programme=><section key={programme} className="formsection"><h2>{programme==='free'?'Free cohort':'Private mentorship'}</h2>{!(learners.data||[]).some(l=>l.programme===programme)&&<p>No active learners.</p>}{(learners.data||[]).filter(l=>l.programme===programme).map(l=><article key={l.user_id} className="card formsection"><h2>{l.learner_code}</h2><SkillEvidence rows={(progress.data||[]).filter(r=>r.user_id===l.user_id)} assessment={(assessments.data||[]).find(r=>r.user_id===l.user_id)||null}/></article>)}</section>)}</>}</Shell>
}
