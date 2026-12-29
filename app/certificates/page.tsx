export const dynamic='force-dynamic'
import Link from 'next/link'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {awardReadiness} from '@/lib/certificate-plan'
import {weeks} from '@/lib/curriculum'
export default async function Certificates(){
 const {db,user,enrollment}=await requireLearner()
 const [m,w]=await Promise.all([db.from('learning_progress').select('step,completed').eq('user_id',user.id),db.from('course_attempts').select('week,completed').eq('user_id',user.id)])
 const readiness=awardReadiness(m.data||[],w.data||[])
 return <Shell title="Certificates" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">Cohort 01 · Completion pathway</div><h1>Earn your certificate</h1><p>Work toward a Shadowroot Academy foundation course completion certificate. This is an academy-issued recognition of reviewed work, not an accredited qualification or professional cybersecurity certification.</p></div>{m.error||w.error?<Notice error text="Unable to verify your completion progress. Please refresh."/>:<><div className="card certificate-progress"><div><span className="section-label">Course progress</span><h2>{readiness.weeks}/8 weeks completed</h2><p>{readiness.missions}/6 Week 1 missions passed</p><div className="bar"><span style={{width:readiness.weeks/8*100+'%'}}/></div></div><span className="badge">{readiness.readyForReview?'Eligible for instructor review':'In progress'}</span></div><div className="card formsection"><h2>Completion requirements</h2><ul className="check-results">{weeks.map(week=><li key={week.week}>{(week.week===1?readiness.missions===6:w.data?.some(r=>r.week===week.week&&r.completed))?'✓':'○'} Week {week.week} · {week.title}</li>)}</ul></div></>}
 <div className="card formsection"><h2>Final review before award</h2><p>The instructor must inspect your final project, confirm your own understanding, review test evidence and check responsible security practices before approving a certificate. Automatic marks alone are not sufficient.</p><p>Certificate issuance, individual certificate PDFs and serial-number verification will be enabled after the review workflow is implemented. No certificates can be issued from this preview of the completion pathway.</p><div className="actions"><Link className="primary" href="/learn">Continue learning</Link><a className="outline" href="/documents/progress">Download progress report</a></div></div></Shell>
}
