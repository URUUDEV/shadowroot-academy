export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {SkillEvidence} from '@/components/skill-evidence'
import {skillTree,skillStatusLabels} from '@/lib/skill-tree'
import {Icon} from '@/components/icon'
import Link from 'next/link'
export default async function Skills(){
 const {db}=await requireInstructor('/instructor/skills')
 const [learners,progress,assessments,attempts,lessons]=await Promise.all([
  db.from('enrollments').select('user_id,learner_code,programme').eq('active',true).order('learner_code'),
  db.from('learning_progress').select('user_id,step,completed,score,attempts'),
  db.from('week_one_reviews').select('user_id,score,mastered,safety_ok'),
  db.from('course_attempts').select('user_id,week,completed,score,attempts'),
  db.from('course_lessons').select('week,title').not('published_at','is',null)
 ])
 const unavailable=!!(learners.error||progress.error||assessments.error||attempts.error||lessons.error)
 const records=unavailable?[]:(learners.data||[]).map(l=>{
  const rows=(progress.data||[]).filter(r=>r.user_id===l.user_id),assessment=(assessments.data||[]).find(r=>r.user_id===l.user_id)||null
  return {learner:l,rows,assessment,tree:skillTree(rows,(attempts.data||[]).filter(r=>r.user_id===l.user_id),lessons.data||[],assessment)}
 })
 return <Shell title="Learner skills" instructor><div className="skill-tree-page"><div className="dash-heading"><div><h1>Skills overview</h1><p>Identify learners needing help, review practical evidence and verify foundation mastery. Free and private learners remain grouped separately.</p></div></div><div className="actions"><Link href="/instructor/mastery" className="outline">View submissions</Link><Link href="/instructor/reviews" className="primary">Record assessment</Link><Link href="/instructor/lessons" className="outline">Weekly feedback</Link></div>{unavailable?<Notice error text="Unable to verify learner records. Refresh before acting."/>:<>{(['free','private'] as const).map(programme=>{
 const group=records.filter(r=>r.learner.programme===programme)
 return <section key={programme} className="skill-tree-section"><div className="skill-section-heading"><div><h2>{programme==='free'?'Free cohort':'Private mentorship'}</h2><p>{group.length} active · {group.filter(r=>r.tree.masteryVerified).length} verified foundations · {group.filter(r=>r.tree.next?.status==='retry').length} awaiting retry</p></div></div>{!group.length&&<p>No active learners.</p>}{group.map(({learner,rows,assessment,tree})=><article key={learner.user_id} className="card coach-skill-card"><div className="coach-skill-summary"><div><h3>{learner.learner_code}</h3><p>{tree.next?skillStatusLabels[tree.next.status]+' · '+tree.next.title:'All evidence checks passed'}</p></div><div className="coach-skill-metrics"><span><strong>{tree.foundationPassed}/6</strong><small>Foundation</small></span><span><strong>{tree.practicalPassed}/7</strong><small>Projects</small></span><span><strong>{tree.earned}/{tree.achievements.length}</strong><small>Achievements</small></span></div><span className={'coach-mastery '+(tree.masteryVerified?'verified':'')}><Icon name={tree.masteryVerified?'check':'clipboard'} size={18}/>{tree.masteryVerified?'Verified':assessment?'Review recorded':'Not reviewed'}</span></div><div className="bar" role="progressbar" aria-label="Required evidence checks passed" aria-valuenow={tree.totalPassed} aria-valuemax={13}><span style={{width:tree.totalPassed/13*100+'%'}}/></div><details className="coach-skill-details"><summary>Inspect mission and project evidence</summary><SkillEvidence rows={rows} assessment={assessment}/><h3>Weekly project checks</h3><ul className="coach-week-evidence">{tree.practical.map(n=><li key={n.id}><div><strong>{n.title}</strong><small>{skillStatusLabels[n.status]}{n.score===null?'':' · '+n.score+'% automatic score'}</small></div><Icon name={n.status==='passed'?'check':n.status==='locked'||n.status==='awaiting-release'?'lock':'clock'} size={20}/></li>)}</ul><h3>Earned achievements</h3><p>{tree.achievements.filter(a=>a.earned).map(a=>a.title).join(' · ')||'None recorded yet.'}</p></details></article>)}</section>
 })}</>}</div></Shell>
}
