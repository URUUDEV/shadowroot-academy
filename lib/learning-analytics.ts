import {skillTree,type MissionEvidence,type WeekEvidence,type MasteryEvidence,type ReleasedLesson} from './skill-tree'
import {missions,weeks} from './curriculum'
export type AnalyticsLearner={user_id:string;learner_code:string;programme:string;active:boolean;cohort:string}
type Identified<T>=T&{user_id:string}
type MissionRecord=Identified<MissionEvidence>&{updated_at:string}
type WeekRecord=Identified<WeekEvidence>&{updated_at:string;feedback:string|null}
type ReviewRecord=Identified<MasteryEvidence>
export type Intervention={kind:'retry'|'assessment'|'feedback'|'practice';title:string;reason:string;action:string;href:string;repeated:boolean;prompt:string}
export type LearnerAnalytics={learner:AnalyticsLearner;foundationPassed:number;projectPassed:number;started:boolean;lastSaved:string|null;nextTitle:string|null;nextStatus:string|null;interventions:Intervention[]}
export type TopicAnalytics={id:string;title:string;attempted:number;passed:number;retry:number}
export type AnalyticsGroup={programme:'free'|'private';learners:LearnerAnalytics[];topics:TopicAnalytics[];active:number;started:number;foundationComplete:number;supportLearners:number;reviewLearners:number;reviewItems:number}
type Input={learners:readonly AnalyticsLearner[];missions:readonly MissionRecord[];weeks:readonly WeekRecord[];reviews:readonly ReviewRecord[];released:ReleasedLesson[]}
const validMission=(step:number)=>Number.isInteger(step)&&step>=1&&step<=6
const validWeek=(week:number)=>Number.isInteger(week)&&week>=2&&week<=8
const latest=(dates:string[])=>dates.filter(s=>Number.isFinite(Date.parse(s))).sort((a,b)=>Date.parse(b)-Date.parse(a))[0]||null
const validProgramme=(programme:string)=>programme==='free'||programme==='private'
export const analyticsTracks=['free','private'] as const
/** Advisory follow-ups, not risk scores or educational eligibility decisions. */
export function learningAnalytics(input:Input):AnalyticsGroup[]{
 const records=input.learners.filter(l=>l.active&&l.cohort==='C01'&&validProgramme(l.programme)).map(learner=>{
  const id=learner.user_id,rows=input.missions.filter(r=>r.user_id===id&&validMission(r.step)),attempts=input.weeks.filter(a=>a.user_id===id&&validWeek(a.week)),review=input.reviews.find(r=>r.user_id===id)||null
  const tree=skillTree(rows,attempts,input.released,review),next=tree.next,interventions:Intervention[]=[]
  if(next?.status==='retry'){
   const mission=next.id.startsWith('mission-'),n=Number(next.id.split('-')[1]),repeated=next.attempts>=2
   interventions.push({kind:'retry',title:next.title,reason:next.attempts+' saved attempt(s) · latest checks not yet passed'+(next.score===null?'':' · '+next.score+'% automatic score'),action:mission?'Inspect mission evidence':'Review assignment',href:mission?'/instructor/mastery#learner-'+id:'/instructor/lessons?week='+n+'&view=feedback#learner-'+id,repeated,prompt:'Ask the learner to explain what they expected, what happened, and the smallest change they would try next. Offer one hint, then ask them to retest.'})
  }
  if(tree.foundationPassed===6&&!review)interventions.push({kind:'assessment',title:'Week 1 assessment',reason:'All six required mission checks passed; no instructor assessment recorded.',action:'Record assessment',href:'/instructor/reviews#learner-'+id,repeated:false,prompt:'Review the learner’s code, explanation and tests. Ask them to demonstrate a permission rule and explain their choices before using the rubric.'})
  if(review&&!review.mastered)interventions.push({kind:'practice',title:'Review existing foundation feedback',reason:'Instructor assessment recorded; further practice indicated.',action:'Review assessment',href:'/instructor/reviews#learner-'+id,repeated:false,prompt:'Revisit the existing feedback with the learner and agree on one practical improvement. Reassess only after reviewing new evidence.'})
  for(const a of attempts.filter(a=>input.released.some(l=>l.week===a.week)&&!a.feedback?.trim())){
   interventions.push({kind:'feedback',title:'Week '+a.week+' feedback',reason:'Latest saved assignment has no instructor feedback.',action:'Provide feedback',href:'/instructor/lessons?week='+a.week+'&view=feedback#learner-'+id,repeated:false,prompt:'Point out one thing that works, one specific improvement, and a repeatable test. Keep feedback private.'})
  }
  return {learner,foundationPassed:tree.foundationPassed,projectPassed:tree.practicalPassed,started:rows.length>0||attempts.length>0,lastSaved:latest([...rows.map(r=>r.updated_at),...attempts.map(a=>a.updated_at)]),nextTitle:next?.title||null,nextStatus:next?.status||null,interventions,rows,attempts}
 })
 return analyticsTracks.map(programme=>{
  const group=records.filter(r=>r.learner.programme===programme)
  // Group by programme; each learner contributes at most one latest record per topic.
  const topic=(id:string,title:string,get:(r:typeof group[number])=>{completed:boolean}|undefined):TopicAnalytics=>{
   const outcomes=group.flatMap(r=>{const row=get(r);return row?[row]:[]})
   const passed=outcomes.filter(r=>r.completed).length
   return {id,title,attempted:outcomes.length,passed,retry:outcomes.length-passed}
  }
  const topics=[...missions.map((m,i)=>topic('mission-'+(i+1),m.title,r=>r.rows.find(x=>x.step===i+1))),...weeks.slice(1).filter(w=>input.released.some(l=>l.week===w.week)).map(w=>topic('week-'+w.week,w.title,r=>r.attempts.find(a=>a.week===w.week)))]
  const learners:LearnerAnalytics[]=group.map(({rows,attempts,...r})=>r).sort((a,b)=>a.learner.learner_code.localeCompare(b.learner.learner_code))
  const supportLearners=learners.filter(r=>r.interventions.some(i=>i.kind==='retry'||i.kind==='practice')).length
  const reviewLearners=learners.filter(r=>r.interventions.some(i=>i.kind==='assessment'||i.kind==='feedback')).length
  return {programme,learners,topics,active:learners.length,started:learners.filter(r=>r.started).length,foundationComplete:learners.filter(r=>r.foundationPassed===6).length,supportLearners,reviewLearners,reviewItems:learners.reduce((n,r)=>n+r.interventions.filter(i=>i.kind==='assessment'||i.kind==='feedback').length,0)}
 })
}
export function analyticsFilter(value:unknown){return value==='free'||value==='private'?value:'all'}
export function interventionFilter(value:unknown){return value==='support'||value==='review'?value:'all'}
export function matchesIntervention(kind:Intervention['kind'],filter:ReturnType<typeof interventionFilter>){
 return filter==='all'||(filter==='support'&&(kind==='retry'||kind==='practice'))||(filter==='review'&&(kind==='assessment'||kind==='feedback'))
}
