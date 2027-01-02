'use client'
import Link from 'next/link'
import {usePathname,useSearchParams} from 'next/navigation'
import {Suspense,useState,useRef} from 'react'
import {Icon} from './icon'
import {isNavigationActive,workspaceNavigation,mobileNavigation} from '@/lib/workspace-navigation'
function Links({instructor,applicant,programme}:{instructor:boolean,applicant:boolean,programme?:string}){
 const path=usePathname(),query=useSearchParams(),[open,setOpen]=useState(false),toggle=useRef<HTMLButtonElement>(null)
 const groups=workspaceNavigation(instructor,applicant,programme),quick=mobileNavigation(instructor,applicant,programme),view=query.get('view')
 return <div className={'workspace-nav-shell'+(open?' nav-expanded':'')} onKeyDown={e=>{if(e.key==='Escape'&&open){setOpen(false);toggle.current?.focus()}}}>
 <nav className="mobile-quick-nav" aria-label="Quick navigation">{quick.map(({href,icon,label})=>{
 const active=isNavigationActive(href,path,view)
 return <Link key={href} href={href} aria-current={active?'page':undefined} className={active?'active':''} onClick={()=>setOpen(false)}><Icon name={icon} size={20}/><span>{label}</span></Link>
 })}<button ref={toggle} type="button" className={open?'active':''} aria-expanded={open} aria-controls="workspace-full-navigation" onClick={()=>setOpen(v=>!v)}><Icon name={open?'close':'menu'} size={20}/><span>{open?'Close':'Menu'}</span></button></nav>
 <nav id="workspace-full-navigation" className="workspace-nav" aria-label="Workspace navigation">{groups.map(group=><div className="navgroup" key={group.label}><div className="navlabel">{group.label}</div>{group.items.map(({href,icon,label})=>{
 const active=isNavigationActive(href,path,view),content=<><Icon name={icon} className="ico"/><span className="navtext">{label}</span></>
 return href==='/documents/progress'?<a key={href} href={href} onClick={()=>setOpen(false)}>{content}</a>:<Link key={href} href={href} aria-current={active?'page':undefined} className={active?'active':''} onClick={()=>setOpen(false)}>{content}</Link>
 })}</div>)}</nav></div>
}
export function WorkspaceNav({instructor,applicant=false,programme}:{instructor:boolean,applicant?:boolean,programme?:string}){return <Suspense fallback={<nav className="workspace-nav" aria-label="Workspace navigation"/>}><Links instructor={instructor} applicant={applicant} programme={programme}/></Suspense>}
