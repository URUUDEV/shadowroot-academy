'use client'
import {useState} from 'react'
import {savePlan} from '@/app/instructor/plans/actions'
import {fillPrivateStarter,type PlanFields} from '@/lib/portfolio-report'
const fields=[['goal','Learning goal','What does the learner want to build or understand?',1000],['focus','Next session focus','Which specific skills will you diagnose and teach?',1000],['assignment','Independent practical task','What should the learner build and test before the next session?',2000],['success_criteria','Success criteria','What must the learner demonstrate independently?',1000]] as const
export function PrivatePlanForm({userId,initial}:{userId:string;initial:PlanFields|null}){
 const [plan,setPlan]=useState<PlanFields>(initial||{goal:'',focus:'',assignment:'',success_criteria:''})
 return <form action={savePlan}><input type="hidden" name="user_id" value={userId}/><div className="callout"><b>Plan a focused private lesson</b><p>Discuss the learner’s goal, diagnose a skill gap, assign one practical task, and agree on a specific success criterion. Fill only blank fields from the starter and adapt them before saving.</p><button className="outline" type="button" onClick={()=>setPlan(fillPrivateStarter)}>Fill blank fields with starter plan</button></div>{fields.map(([key,label,hint,max])=><label key={key}>{label}<small className="muted">{hint}</small><textarea name={key} minLength={3} maxLength={max} required value={plan[key]} onChange={e=>setPlan(old=>({...old,[key]:e.target.value}))}/></label>)}<button className="primary">Save individual plan</button></form>
}
