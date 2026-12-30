export const dynamic='force-dynamic'
import Link from 'next/link'
import {redirect} from 'next/navigation'
import {requireLearner} from '@/lib/access'
import {Shell} from '@/components/shell'
export default async function Mentorship(){
 const {enrollment}=await requireLearner()
 if(enrollment.programme!=='private')redirect('/workspace')
 return <Shell title="Private mentorship" programme="private"><div className="lessonhead"><div className="eyebrow">Your individual learning plan</div><h1>Private mentorship</h1><p>Your lessons are scheduled separately with your instructor. You have access to the ROOT guided tasks, resources, coding workspace and personalised feedback.</p></div><div className="resource-grid">
 <article className="card"><h2>1. Prepare before your first lesson</h2><p>Check your device, internet and browser. Complete the readiness assessment with your learner ID and return it privately to the instructor. Tell the instructor about your goals and any accessibility needs.</p><a className="primary" href="/resources/learner-readiness.pdf" download>Readiness assessment PDF</a></article>
 <article className="card"><h2>2. Arrange your individual session</h2><p>Your instructor confirms the individual time and publishes a private meeting link. Do not join ordinary free-cohort classes or share your invite. The shared orientation is open to all approved learners.</p><Link className="primary" href="/live">My scheduled sessions</Link></article>
 <article className="card"><h2>3. Learn and build</h2><p>Start with how web apps work, then build a simple TaskHub page. Work through the missions at your pace and share code, evidence and questions with your instructor.</p><div className="actions"><Link className="primary" href="/lab">Coding workspace</Link><Link className="outline" href="/learn">Learning path</Link></div></article>
 <article className="card"><h2>4. Session and certificate arrangements</h2><p>Private mentorship costs K150 per individual lesson. If you have already paid for a lesson, do not pay twice; contact the instructor to confirm the payment and session. Certificate collection is K100 only after successful completion and final review.</p><div className="actions"><a className="outline" href="https://wa.me/260979501830">Contact instructor</a><Link className="outline" href="/certificates">Certificate preview</Link></div></article>
 </div></Shell>
}
