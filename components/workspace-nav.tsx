'use client'
import Link from 'next/link'
import {usePathname,useSearchParams} from 'next/navigation'
import {Suspense} from 'react'
import {Icon} from './icon'
import {isNavigationActive,workspaceNavigation} from '@/lib/workspace-navigation'
function Links({instructor,applicant,programme}:{instructor:boolean,applicant:boolean,programme?:string}){
 const path=usePathname(),query=useSearchParams()
 const groups=workspaceNavigation(instructor,applicant,programme)
 return <nav className="workspace-nav" aria-label="Workspace navigation">{groups.map(group=><div className="navgroup" key={group.label}><div className="navlabel">{group.label}</div>{group.items.map(({href,icon,label})=>{
 const active=isNavigationActive(href,path,query.get('view')),content=<><Icon name={icon} className="ico"/><span className="navtext">{label}</span></>
 return href==='/documents/progress'?<a key={href} href={href}>{content}</a>:<Link key={href} href={href} aria-current={active?'page':undefined} className={active?'active':''}>{content}</Link>
 })}</div>)}</nav>
}
export function WorkspaceNav({instructor,applicant=false,programme}:{instructor:boolean,applicant?:boolean,programme?:string}){return <Suspense fallback={<nav className="workspace-nav" aria-label="Workspace navigation"/>}><Links instructor={instructor} applicant={applicant} programme={programme}/></Suspense>}
