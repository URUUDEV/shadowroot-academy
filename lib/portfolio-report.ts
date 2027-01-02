import {weeks} from './curriculum'
import {catDate} from './learner-operations'
export function reportWeek(value:unknown){return typeof value==='string'&&/^[1-8]$/.test(value)?Number(value):null}
export function weekWindow(week:number){
 if(!Number.isInteger(week)||week<1||week>8)throw new RangeError('Invalid programme week')
 const start=Date.UTC(2027,0,4)+(week-1)*7*86400000
 return {start:new Date(start).toISOString().slice(0,10),end:new Date(start+6*86400000).toISOString().slice(0,10)}
}
export function dateInWeek(date:string,week:number){const {start,end}=weekWindow(week);return /^\d{4}-\d{2}-\d{2}$/.test(date)&&date>=start&&date<=end}
export function attendanceSummary(records:readonly {status:string;starts_at:string}[],week:number){
 const counts={present:0,late:0,absent:0,excused:0}
 for(const r of records){const t=Date.parse(r.starts_at);if(Number.isFinite(t)&&dateInWeek(catDate(t),week)&&Object.hasOwn(counts,r.status))counts[r.status as keyof typeof counts]++}
 return counts
}
export function portfolioItems(mission:{code:string;reflection:string;completed:boolean;score:number}|null,evidence:{code:string;reflection:string}|null,attempts:readonly {week:number;evidence:string;reflection:string;completed:boolean;score:number}[]){
 const items=[]
 if(mission?.code.trim())items.push({key:'html',title:'Week 1 · First HTML page',filename:'taskhub-week1-source.txt',source:mission.code,reflection:mission.reflection,status:mission.completed?'Mission passed':'Needs revision',score:mission.score,href:'/lab?step=3'})
 if(evidence&&(evidence.code.trim()||evidence.reflection.trim()))items.push({key:'evidence',title:'Week 1 · Project evidence',filename:'taskhub-week1-evidence.txt',source:evidence.code,reflection:evidence.reflection,status:'Submitted for review',score:null,href:'/workspace?view=evidence'})
 for(const w of weeks.slice(1)){const a=attempts.find(r=>r.week===w.week);if(a&&(a.evidence.trim()||a.reflection.trim()))items.push({key:'week-'+w.week,title:'Week '+w.week+' · '+w.deliverable,filename:'taskhub-week'+w.week+'-evidence.txt',source:a.evidence,reflection:a.reflection,status:a.completed?'Assignment passed':'Needs revision',score:a.score,href:'/learn/week/'+w.week})}
 return items
}
export const privateStarter={
 goal:'Build and explain a small, useful web application for a fictional user. Set a specific goal together after the readiness discussion.',
 focus:'Diagnose prior experience; trace a browser request, then build a static HTML structure independently. Review safe AI use.',
 assignment:'Create a fictional project page with a heading, explanation, list, label, input and button. Save the source privately and record two expected versus actual checks.',
 success_criteria:'Explain the purpose of each element, demonstrate the page, describe what it cannot do yet, and explain one permission rule. Keep real personal data and secrets out of the work.'
} as const
export type PlanFields={goal:string;focus:string;assignment:string;success_criteria:string}
export function fillPrivateStarter(old:PlanFields):PlanFields{
 return {goal:old.goal.trim()?old.goal:privateStarter.goal,focus:old.focus.trim()?old.focus:privateStarter.focus,assignment:old.assignment.trim()?old.assignment:privateStarter.assignment,success_criteria:old.success_criteria.trim()?old.success_criteria:privateStarter.success_criteria}
}
