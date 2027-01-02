import {missionGuides} from '@/lib/week-one-learning'
import Link from 'next/link'
export function MissionGuide({step}:{step:number}){
 const g=missionGuides[step-1]
 if(!g)return null
 return <section className="card mission-guide formsection"><span className="section-label">Learn before you submit</span><h2>What you will be able to do</h2><p className="mission-goal">{g.goal}</p><div className="mission-guide-grid"><div><h3>Understand</h3><p>{g.explanation}</p></div><div><h3>Real-world example</h3><p>{g.example}</p></div></div><h3>Put it into practice</h3><ol className="mission-instructions">{g.steps.map(s=><li key={s}>{s}</li>)}</ol><div className="callout"><strong>Check your work</strong><p>{g.check}</p></div><details className="mission-hint"><summary>Need a hint?</summary><p>{g.hint}</p></details>{(step===2||step===4)&&<p className="minorwarning">Open the Practice section to try the request simulator.</p>}{step===5&&<Link className="outline" href="/lab?step=3">Review your HTML mission ↗</Link>}{step===3&&<p className="minorwarning">Open Build & submit to use the coding editor. After downloading your HTML, use the <Link className="linktext" href="/github-guide">Git & GitHub guide</Link> to save your work securely.</p>}</section>
}
