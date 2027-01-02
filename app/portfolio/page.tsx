export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {portfolioItems} from '@/lib/portfolio-report'
import {PortfolioShowcase} from '@/components/portfolio-showcase'
import {Icon} from '@/components/icon'
import Link from 'next/link'
export default async function Portfolio(){
 const {db,user,enrollment}=await requireLearner()
 const [mission,evidence,attempts,review]=await Promise.all([
  db.from('learning_progress').select('code,reflection,completed,score').eq('user_id',user.id).eq('step',3).maybeSingle(),
  db.from('submissions').select('code,reflection').eq('user_id',user.id).eq('lesson_key','week-1').maybeSingle(),
  db.from('course_attempts').select('week,evidence,reflection,completed,score,feedback').eq('user_id',user.id).order('week'),
  db.from('week_one_reviews').select('feedback').eq('user_id',user.id).maybeSingle()
 ])
 const failed=mission.error||evidence.error||attempts.error
 const items=failed?[]:portfolioItems(mission.data,evidence.data,attempts.data||[])
 const feedback=[...(review.data?.feedback?[{key:'html',text:review.data.feedback}]:[]),...(attempts.data||[]).flatMap(a=>a.feedback?[{key:'week-'+a.week,text:a.feedback}]:[])]
 return <Shell title="My portfolio" programme={enrollment.programme}><div className="portfolio-page"><div className="portfolio-hero"><div><div className="eyebrow"><Icon name="portfolio" size={17}/> Private project collection</div><h1>My project portfolio</h1><p>Turn your TaskHub project evidence into a showcase you can keep. Select saved work, document what you built and export a professional PDF. Nothing is published automatically.</p><div className="actions"><Link className="primary" href="/lab">Continue building <Icon name="arrow" size={17}/></Link><Link className="outline" href="/github-guide"><Icon name="git" size={17}/> GitHub guide</Link></div></div><div className="portfolio-hero-icon"><Icon name="portfolio" size={66}/></div></div>
 {failed?<Notice error text="Could not verify your saved evidence. Refresh before downloading."/>:!items.length?<section className="card portfolio-empty"><span className="dashboard-icon"><Icon name="code" size={24}/></span><h2>Your first project starts here</h2><p>Complete Mission 3 or save Week 1 project evidence. Your submitted work will appear here automatically.</p><div className="actions"><Link className="primary" href="/lab">Continue learning</Link><Link className="outline" href="/workspace?view=evidence">Save project evidence</Link></div></section>:<>{review.error&&<Notice error text="Week 1 instructor feedback is temporarily unavailable; saved project evidence is still shown."/>}<PortfolioShowcase items={items} feedback={feedback}/></>}
 <div className="callout"><strong>Share responsibly</strong><p>Keep code and repositories private by default. Never include API keys, passwords or real personal data. Guardian approval is required where applicable. A portfolio is a showcase, not a certificate of competency.</p></div><div className="actions"><Link className="outline" href="/skills">Skill tree</Link><Link className="outline" href="/reports">Weekly reports</Link></div></div></Shell>
}
