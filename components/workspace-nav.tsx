'use client'
import Link from 'next/link'
import {usePathname,useSearchParams} from 'next/navigation'
import {Suspense} from 'react'
const learner=[['/workspace','⌂','Overview'],['/learn','▤','Learning path'],['/lab','⌘','Practice lab'],['/workspace?view=evidence','✓','My submissions'],['/resources','↓','Resources'],['/apply','▣','Enrollment record']]
const applicantLinks=[['/workspace','⌂','Overview'],['/apply','▣','My application'],['/demo/index.html','⌘','Public practice demo']]
const staff=[['/instructor','⌂','Overview'],['/instructor?view=admissions','▤','Admissions'],['/instructor?view=learners','▣','Learner registry'],['/instructor?view=evidence','✓','Evidence review'],['/instructor?view=audit','◈','Audit history'],['/security','◉','Account security']]
function Links({instructor,applicant}:{instructor:boolean,applicant:boolean}){const path=usePathname(),query=useSearchParams();return <nav aria-label="Workspace navigation"><div className="navlabel">{instructor?'Management':'Workspace'}</div>{(instructor?staff:applicant?applicantLinks:learner).map(([href,icon,label])=>{const [base,q]=href.split('?'),target=q?new URLSearchParams(q).get('view'):null,active=path===base&&(query.get('view')||null)===target;return <Link key={href} href={href} aria-current={active?'page':undefined} className={active?'active':''}><span className="ico" aria-hidden>{icon}</span>{label}</Link>})}</nav>}
export function WorkspaceNav({instructor,applicant=false}:{instructor:boolean,applicant?:boolean}){return <Suspense fallback={<nav aria-label="Workspace navigation"/>}><Links instructor={instructor} applicant={applicant}/></Suspense>}
