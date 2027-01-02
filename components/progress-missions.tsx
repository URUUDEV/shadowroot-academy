import Link from 'next/link'
import {Icon} from './icon'
import type {IconName} from '@/lib/workspace-navigation'
const missionIcons:IconName[]=['target','book','code','shield','checklist','spark']
import {missions} from '@/lib/curriculum'
import {nextStep,type Progress} from '@/lib/mastery'
export function ProgressMissions({rows,unavailable=false}:{rows:Progress[],unavailable?:boolean}){
 const next=unavailable?0:nextStep(rows)
 return <div className="mission-grid compact-missions">{missions.map((m,i)=>{const row=rows.find(r=>r.step===i+1),locked=i+1>next;return <article className={'card mission '+(locked?'locked-mission':'')} key={m.id}><div className="mission-icon-row"><span className="dashboard-icon"><Icon name={missionIcons[i]}/></span><Icon name={row?.completed?'check':locked?'lock':'clock'} className="mission-status-icon" size={18}/></div><span className="stage">{m.stage} · {m.duration}</span><h3>{m.title}</h3><p>{m.description}</p><small className="muted">{row?.completed?'Passed · '+row.score+'%':locked?'Locked':row?'Attempted · '+row.score+'%':'Ready'}</small>{locked?<span className="outline" aria-disabled="true"><Icon name="lock" size={15}/> Complete previous mission</span>:<Link className="soft" href={'/lab?step='+(i+1)}>{row?.completed?'Review':'Open mission'} <Icon name="arrow" size={15}/></Link>}</article>})}</div>
}
