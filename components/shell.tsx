import Link from 'next/link'
import {logout} from '@/app/actions'
import {WorkspaceNav} from '@/components/workspace-nav'
export function Brand(){return <Link className="brand" href="/"><img className="brand-image" src="/brand/optimized/academy-logo-v1-112.webp" decoding="async" width="49" height="49" alt=""/><span>Shadowroot<small>ACADEMY / TASKHUB</small></span></Link>}
export function Shell({children,title,programme,instructor=false}:{children:React.ReactNode,title:string,programme?:string,instructor?:boolean}){
return <><aside className="sidebar"><Brand/><div className="cohort"><span className="dot"/>{instructor?'Instructor studio':programme==='private'?'Private mentorship':'Free cohort'}<small>Cohort 01 · 2027</small></div><WorkspaceNav instructor={instructor}/><div className="sidefoot"><span className="dot"/><span>Authorized workspace<small>Fictional data in labs</small></span></div></aside><div className="app"><header><div className="crumb">Academy <span>/</span> <strong>{title}</strong></div><form action={logout}><button className="outline">Sign out</button></form></header><main>{children}</main><footer>Shadowroot Academy · Build. Understand. Secure.</footer></div></>}
export function Notice({text,error=false}:{text:string,error?:boolean}){return <div role="status" className={'notice'+(error?' error':'')}>{text}</div>}
