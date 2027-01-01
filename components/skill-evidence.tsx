import Link from 'next/link'
import {skillSnapshot} from '@/lib/learning-coach'
import type {Progress} from '@/lib/mastery'
export type SkillRow=Pick<Progress,'step'|'completed'|'score'|'attempts'>
export type AssessmentSummary={score:number;mastered:boolean;safety_ok:boolean}
export function SkillEvidence({rows,assessment,learner=false}:{rows:SkillRow[];assessment:AssessmentSummary|null;learner?:boolean}){
 const skills=skillSnapshot(rows),passed=skills.filter(s=>s.status==='mission passed').length
 const next=skills.find(s=>s.status!=='mission passed')
 return <><div className="sectionhead"><h3>Mission evidence</h3><span className="badge">{passed}/6 passed</span></div><div className="bar"><span style={{width:passed/6*100+'%'}}/></div><div className="skill-grid">{skills.map(s=><div className="skill-item" key={s.step}><span className={'skill-status '+(s.status==='mission passed'?'skill-passed':'')}>{s.status}</span><h3>{s.title}</h3><p>{s.description}</p><small className="muted">{s.score===null?'No marked submission':s.score+'% automatic score · '+s.attempts+' attempt(s)'}</small>{learner&&(s.status==='mission passed'||s.step===next?.step)&&<div className="actions"><Link className="outline" href={'/lab?step='+s.step}>{s.status==='mission passed'?'Review mission':'Continue mission'} ↗</Link></div>}</div>)}</div><div className="callout"><b>Instructor assessment · {assessment?assessment.mastered?'Mastery demonstrated':'Further practice required':'Not yet assessed'}</b><p>{assessment?assessment.score+'/100 · '+(assessment.safety_ok?'Safety confirmed':'Safety review needed'):'Your instructor will review practical understanding, safety and independence. Automated passes alone do not establish mastery.'}</p>{learner&&<Link className="linktext" href="/learn">View assessment details ↗</Link>}</div></>
}
