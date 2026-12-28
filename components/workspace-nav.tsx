'use client'
import Link from 'next/link'
import {usePathname,useSearchParams} from 'next/navigation'
import {Suspense} from 'react'
const learner=[['/workspace','⌂','Overview'],['/learn','▤','Learning path'],['/lab','⌘','Practice lab'],['/workspace?view=evidence','✓','My submissions'],['/resources','↓','Resources'],['/apply','▣','Enrollment record']]
const staff=[['/instructor','⌂','Overview'],['/instructor?view=admissions','▤','Admissions'],['/instructor?view=learners','▣','Learner registry'],['/instructor?view=evidence','✓','Evidence review'],['/instructor?view=audit','◈','Audit history'],['/security','◉','Account security']]
function Links({instructor}:{instructor:boolean}){const path=usePathname(),query=useSearchParams();return <nav aria-label="Workspace navigation"><div className="navlabel">{instructor?'Management':'Workspace'}</div>{(instructor?staff:learner).map(([href,icon,label])=>{const [base,q]=href.split('?'),target=q?new URLSearchParams(q).get('view'):null,active=path===base&&(query.get('view')||null)===target;return <Link key={href} href={href} aria-current={active?'page':undefined} className={active?'active':''}><span className="ico" aria-hidden>{icon}</span>{label}</Link>})}</nav>}
export function WorkspaceNav({instructor}:{instructor:boolean}){return <Suspense fallback={<nav aria-label="Workspace navigation"/>}><Links instructor={instructor}/></Suspense>}
