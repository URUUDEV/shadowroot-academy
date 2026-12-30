export const dynamic='force-dynamic'
import Link from 'next/link'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {awardReadiness,certificateState,CERTIFICATE_COLLECTION_FEE_ZMW} from '@/lib/certificate-plan'
import {weeks} from '@/lib/curriculum'
export default async function Certificates(){
 const {db,user,enrollment}=await requireLearner()
 const [m,w,a]=await Promise.all([db.from('learning_progress').select('step,completed').eq('user_id',user.id),db.from('course_attempts').select('week,completed').eq('user_id',user.id),db.from('certificate_awards').select('award_name,fee_zmw,reviewed_at,paid_at,serial').eq('user_id',user.id).maybeSingle()])
 const readiness=awardReadiness(m.data||[],w.data||[])
 const state=certificateState(readiness.readyForReview,a.data)
 const unavailable=!!(m.error||w.error||a.error)
 return <Shell title="Certificates" programme={enrollment.programme}>
 <div className="lessonhead"><div className="eyebrow">Cohort 01 · Completion pathway</div><h1>Earn your certificate</h1><p>Complete all eight weeks and pass the instructor’s final project review. The cohort is free; certificate collection costs K{CERTIFICATE_COLLECTION_FEE_ZMW} only after successful completion. Academy-issued recognition, not an accredited qualification.</p></div>
 {unavailable?<Notice error text="Unable to verify your certificate status. Please refresh or contact the Academy."/>:<>
 <div className="card certificate-progress"><div><span className="section-label">Course progress</span><h2>{readiness.weeks}/8 weeks completed</h2><p>{readiness.missions}/6 Week 1 missions passed</p><div className="bar"><span style={{width:readiness.weeks/8*100+'%'}}/></div></div><span className="badge">{state==='released'?'Released':state==='payment'?'Approved · K100 collection':state==='review'?'Awaiting final review':'In progress'}</span></div>
 <div className="card formsection"><div className="sectionhead"><h2>Certificate preview</h2><span className="badge">Sample · Not valid</span></div>
 <div className="certificate-sample" aria-label="Sample certificate, not valid for use"><div className="certificate-sample-watermark">PREVIEW ONLY<br/>NOT VALID</div><div className="certificate-sample-brand">SHADOWROOT ACADEMY</div><div className="certificate-sample-title">Certificate of Completion</div><p>Presented to</p><h3>{a.data?.award_name||'Learner name'}</h3><p>Full-stack Development with AI &amp; Cybersecurity Foundations</p><p>Cohort 01 · 2027</p><small>Sample only · No certificate number or official authorization</small></div>
 {state==='released'?<><Notice text="Payment verified. Your official certificate is available."/><a className="primary" href="/certificates/download">Download official certificate PDF</a></>:state==='payment'?<><p>Your final review is approved. The K100 collection fee is now due only if you want to collect your certificate. After the instructor verifies payment, your official PDF will unlock.</p><a className="primary" href="https://wa.me/260979501830?text=Hello%20Shadowroot%20Academy%2C%20I%20would%20like%20to%20arrange%20certificate%20collection.">Arrange certificate collection</a></>:<p>{state==='review'?'The instructor must approve your final project before any certificate payment is requested.':'No certificate payment is required now. Keep learning; your final review takes place at the end of the cohort.'}</p>}
 </div><div className="card formsection"><h2>Completion requirements</h2><ul className="check-results">{weeks.map(week=><li key={week.week}>{(week.week===1?readiness.missions===6:w.data?.some(r=>r.week===week.week&&r.completed))?'✓':'○'} Week {week.week} · {week.title}</li>)}</ul></div></>}
 <div className="card formsection"><h2>Final review before award</h2><p>The instructor must inspect your final project, confirm your own understanding, review test evidence and check responsible security practices before approving a certificate. Automatic marks alone are not sufficient. Your progress report stays available regardless of payment.</p><div className="actions"><Link className="primary" href="/learn">Continue learning</Link><a className="outline" href="/documents/progress">Download progress report</a></div></div></Shell>
}
