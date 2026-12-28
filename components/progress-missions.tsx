import Link from 'next/link'
import {missions} from '@/lib/curriculum'
import {nextStep,type Progress} from '@/lib/mastery'
export function ProgressMissions({rows,unavailable=false}:{rows:Progress[],unavailable?:boolean}){
 const next=unavailable?0:nextStep(rows)
 return <div className="mission-grid compact-missions">{missions.map((m,i)=>{const row=rows.find(r=>r.step===i+1),locked=i+1>next;return <article className={'card mission '+(locked?'locked-mission':'')} key={m.id}><span className="stage">{m.stage} · {m.duration}</span><h3>{m.title}</h3><p>{m.description}</p><small className="muted">{row?.completed?'Passed · '+row.score+'%':locked?'Locked':row?'Attempted · '+row.score+'%':'Ready'}</small>{locked?<span className="outline" aria-disabled="true">Complete previous mission</span>:<Link className="soft" href={'/lab?step='+(i+1)}>{row?.completed?'Review':'Open mission'} ↗</Link>}</article>})}</div>
}
