import Link from 'next/link'
import {Icon} from './icon'
import type {IconName} from '../lib/workspace-navigation'
import {progressPercent} from '../lib/dashboard-display'
export function DashboardMetric({label,icon,value,detail,progress,href}:{label:string;icon:IconName;value:string;detail:string;progress?:{value:number|null;total:number};href?:string}){
 const percent=progress?progressPercent(progress.value,progress.total):null
 return <article className="dash-metric"><div className="dash-metric-heading"><span className="dashboard-icon"><Icon name={icon}/></span><span>{label}</span></div><div className="dash-metric-value">{value}</div>{percent!==null&&<div className="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{width:percent+'%'}}/></div>}<div className="dash-metric-foot"><small>{detail}</small>{href&&<Link href={href} aria-label={'Open '+label} className="metric-link"><Icon name="chevron" size={19}/></Link>}</div></article>
}
export function DashboardLink({label,detail,icon,href,download=false}:{label:string;detail?:string;icon:IconName;href:string;download?:boolean}){
 const content=<><span className="dashboard-icon"><Icon name={icon}/></span><span className="dash-link-copy"><strong>{label}</strong>{detail&&<small>{detail}</small>}</span><Icon name="chevron" size={18}/></>
 return download?<a href={href} download className="dash-link">{content}</a>:<Link href={href} className="dash-link">{content}</Link>
}
