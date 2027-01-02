export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {LearnerSkillTree} from '@/components/skill-tree'
import {skillTree} from '@/lib/skill-tree'
import Link from 'next/link'
export default async function Skills(){
 const {db,user,enrollment}=await requireLearner()
 const [progress,assessment,attempts,lessons]=await Promise.all([
  db.from('learning_progress').select('step,completed,score,attempts').eq('user_id',user.id),
  db.from('week_one_reviews').select('score,mastered,safety_ok').eq('user_id',user.id).maybeSingle(),
  db.from('course_attempts').select('week,completed,score,attempts').eq('user_id',user.id),
  db.from('course_lessons').select('week,title').not('published_at','is',null)
 ])
 return <Shell title="My skills" programme={enrollment.programme}>{progress.error||assessment.error||attempts.error||lessons.error?<><h1>Your skill tree</h1><Notice error text="Your official evidence could not be loaded. Refresh before using this report."/><Link className="outline" href="/learn">Learning path</Link></>:<LearnerSkillTree tree={skillTree(progress.data||[],attempts.data||[],lessons.data||[],assessment.data)}/>}</Shell>
}
