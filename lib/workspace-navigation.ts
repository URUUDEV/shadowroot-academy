export type IconName='dashboard'|'book'|'code'|'video'|'git'|'download'|'clipboard'|'library'|'id'|'award'|'chat'|'bell'|'checklist'|'target'|'calendar'|'skills'|'portfolio'|'chart'|'spark'|'users'|'presentation'|'shield'|'history'|'logout'|'arrow'|'lock'|'check'|'user'|'clock'|'chevron'|'help'|'menu'|'close'
export type NavItem={href:string;icon:IconName;label:string}
export type NavGroup={label:string;items:NavItem[]}
const item=(href:string,icon:IconName,label:string):NavItem=>({href,icon,label})
const overview=item('/workspace','dashboard','Overview')
const live=item('/live','video','Live classes')
const submissions=item('/workspace?view=evidence','clipboard','My submissions')
export function workspaceNavigation(instructor:boolean,applicant:boolean,programme?:string):NavGroup[]{
 if(instructor)return [
 {label:'Overview',items:[item('/instructor','dashboard','Overview'),item('/instructor/operations','checklist','Classroom readiness'),item('/instructor?view=admissions','users','Admissions'),item('/instructor?view=learners','id','Learner registry')]},
 {label:'Teaching',items:[item('/instructor/lessons','book','Lesson studio'),item('/instructor/materials','library','Teaching materials'),item('/instructor/delivery','presentation','Teaching console'),item('/instructor/classroom','video','Live classroom'),item('/instructor/classes','calendar','Live classes'),item('/instructor/plans','target','Private learner plans')]},
 {label:'Assessment',items:[item('/instructor?view=evidence','clipboard','Evidence review'),item('/instructor/reviews','checklist','Week 1 assessment'),item('/instructor/mastery','chart','Mastery review'),item('/instructor/skills','skills','Learner skills'),item('/instructor/analytics','chart','Learning analytics'),item('/instructor/attendance','calendar','Attendance'),item('/instructor/certificates','award','Certificate readiness')]},
 {label:'Management',items:[item('/instructor/chat','chat','Academy chat'),item('/instructor/notifications','bell','Announcements'),item('/instructor?view=audit','history','Audit history'),item('/security','shield','Account security')]}
 ]
 if(applicant)return [{label:'Workspace',items:[overview,item('/apply','id','My application'),item('/demo/index.html','code','Public practice demo')]}]
 const privateTrack=programme==='private'
 return [
 {label:'Workspace',items:[overview,...(privateTrack?[item('/mentorship','target','Private mentorship')]:[]),item('/start','checklist','Getting started'),live,item('/notifications','bell','Notifications')]},
 {label:'Learn & build',items:[item('/learn','book','Learning path'),item('/lab','code','Coding workspace'),item('/challenges','target','Daily challenge'),item('/tutor','spark','ROOT tutor'),item('/github-guide','git','GitHub guide'),item('/resources','library','Resources')]},
 {label:'My progress',items:[submissions,item('/skills','skills','My skills'),item('/portfolio','portfolio','My portfolio'),item('/reports','chart','Weekly reports'),item('/documents/progress','download','Progress PDF'),item('/attendance','calendar','My attendance'),item('/certificates','award','Certificates')]},
 {label:'Account & support',items:[item('/apply','id','Enrollment record'),item('/chat','chat','Academy chat')]}
 ]
}
export function isNavigationActive(href:string,path:string,view:string|null){
 const [base,q]=href.split('?'),target=q?new URLSearchParams(q).get('view'):null
 if(path===base)return base==='/workspace'||base==='/instructor'?target===view:!target
 return !target&&(base==='/learn'||base==='/live')&&path.startsWith(base+'/')
}

/** Only quick links already available to this role appear in the small-screen navigation. */
export function mobileNavigation(instructor:boolean,applicant:boolean,programme?:string){
 const all=workspaceNavigation(instructor,applicant,programme).flatMap(g=>g.items)
 const paths=instructor?['/instructor','/instructor/operations','/instructor/classroom','/instructor/classes']:applicant?['/workspace','/apply','/demo/index.html']:['/workspace',programme==='private'?'/mentorship':'/learn','/lab','/live']
 const names=instructor?['Home','Readiness','Classroom','Schedule']:applicant?['Home','Application','Practice']:['Home',programme==='private'?'Mentorship':'Learn','Code','Live']
 return paths.flatMap((p,i)=>{const entry=all.find(a=>a.href===p);return entry?[{...entry,label:names[i]}]:[]})
}
