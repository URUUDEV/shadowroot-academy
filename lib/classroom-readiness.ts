import {checklist,eligibleForClass} from './learner-operations'
import {upcomingClasses} from './upcoming-classes'
export type Learner={user_id:string;learner_code:string;programme:string;active:boolean;cohort:string;created_at:string}
export type ClassRecord={id:string;title:string;programme:string;learner_user_id:string|null;shared_orientation:boolean;starts_at:string;duration:number;status:string}
type Check={item:string;completed:boolean}
type Progress={step:number;completed:boolean}
type Attendance={user_id:string;class_id:string;status:string}
export function knownReadiness(rows:readonly Check[]){return checklist.filter(c=>rows.some(r=>r.completed&&r.item===c.key)).map(c=>c.key)}
export function passedMissions(rows:readonly Progress[]){return [1,2,3,4,5,6].filter(s=>rows.some(r=>r.completed&&r.step===s))}
function ended(c:ClassRecord,now:number){return c.status==='scheduled'&&Number.isFinite(Date.parse(c.starts_at))&&c.duration>0&&Date.parse(c.starts_at)+c.duration*60000<=now}
export function orientationStatus(e:Learner,c:ClassRecord|undefined,attendance:readonly Attendance[],now=Date.now()){
 if(!c||!ended(c,now))return 'not-held' as const
 if(!eligibleForClass(c,e))return 'joined-later' as const
 const r=attendance.find(r=>r.class_id===c.id&&r.user_id===e.user_id)
 if(r?.status==='present'||r?.status==='late')return 'attended' as const
 if(r?.status==='absent'||r?.status==='excused')return 'missed' as const
 return 'unrecorded' as const
}
export const orientationLabels={attended:'Attended',missed:'Catch-up needed',unrecorded:'Attendance not recorded','joined-later':'Joined after orientation','not-held':'Not yet held'} as const
type SnapshotInput={learners:readonly Learner[];checks:readonly (Check&{user_id:string})[];progress:readonly (Progress&{user_id:string})[];reviews:readonly {user_id:string;mastered?:boolean}[];plans:readonly {user_id:string}[];attendance:readonly Attendance[];classes:readonly ClassRecord[]}
export function classroomSnapshot(input:SnapshotInput,now=Date.now()){
 const classes=input.classes.filter(c=>c.status==='scheduled')
 const orientation=classes.filter(c=>c.shared_orientation&&ended(c,now)).sort((a,b)=>Date.parse(b.starts_at)-Date.parse(a.starts_at))[0]
 return input.learners.filter(e=>e.active&&e.cohort==='C01'&&['free','private'].includes(e.programme)).map(e=>{
  const ready=knownReadiness(input.checks.filter(r=>r.user_id===e.user_id)),missions=passedMissions(input.progress.filter(r=>r.user_id===e.user_id))
  const eligible=classes.filter(c=>eligibleForClass(c,e))
  const missingAttendance=eligible.filter(c=>ended(c,now)&&!input.attendance.some(r=>r.class_id===c.id&&r.user_id===e.user_id))
  const upcoming=upcomingClasses(eligible.filter(c=>!c.shared_orientation),now)
  const review=input.reviews.find(r=>r.user_id===e.user_id)
  const plan=input.plans.some(r=>r.user_id===e.user_id)
  return {...e,ready,missions,orientation:orientationStatus(e,orientation,input.attendance,now),missingAttendance,nextClass:upcoming[0],reviewed:!!review,mastered:review?.mastered,reviewDue:missions.length===6&&!review,privatePlanNeeded:e.programme==='private'&&!plan,privateSessionNeeded:e.programme==='private'&&!upcoming.length}
 })
}
export function learnerNextAction(p:{ready:number;missions:number;programme:string;reviewed:boolean;mastered?:boolean;hasPlan:boolean;nextWeek:number|null}){
 if(p.ready<checklist.length)return {title:'Complete your readiness checks',detail:'Check your setup, safety agreement and class access before the lesson.',href:'/start'}
 if(p.programme==='private'&&!p.hasPlan)return {title:'Arrange your individual learning plan',detail:'Discuss your learning goal with the instructor and review your private mentorship instructions.',href:'/mentorship'}
 if(p.missions<6)return {title:'Continue your guided practice',detail:'Work through the next available mission. Explain, build and test your own solution.',href:'/lab'}
 if(!p.reviewed)return {title:'Prepare your Week 1 evidence',detail:'Save your own work and test notes for instructor review. This recommendation does not change lesson unlocking.',href:'/workspace?view=evidence'}
 if(p.mastered===false)return {title:'Practice your instructor’s feedback',detail:'Read the Week 1 feedback and improve your work. This advice does not alter access to released lessons.',href:'#week-one-feedback'}
 if(p.nextWeek!==null)return {title:'Continue Week '+p.nextWeek,detail:'This lesson is available under the existing release and prerequisite rules.',href:'/learn/week/'+p.nextWeek}
 return {title:'Review the learning path',detail:'Check your progress and keep practicing while you wait for the next lesson.',href:'/learn'}
}
