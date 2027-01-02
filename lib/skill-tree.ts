import {skillDefinitions} from './learning-coach'
import {weeks} from './curriculum'
import type {IconName} from './workspace-navigation'

export type MissionEvidence={step:number;completed:boolean;score:number;attempts:number}
export type WeekEvidence={week:number;completed:boolean;score:number;attempts:number}
export type MasteryEvidence={score:number;mastered:boolean;safety_ok:boolean}
export type ReleasedLesson={week:number;title:string}
export type SkillNode={id:string;title:string;description:string;icon:IconName;status:'passed'|'retry'|'ready'|'locked'|'awaiting-release';score:number|null;attempts:number;href:string|null;requirement:string}
const foundationIcons:IconName[]=['target','book','code','shield','checklist','spark']
const weekIcons:IconName[]=['code','spark','code','library','shield','checklist','portfolio']
export function skillTree(missions:MissionEvidence[],weeksEvidence:WeekEvidence[],released:ReleasedLesson[],review:MasteryEvidence|null){
 const missionPassed=(step:number)=>missions.some(m=>m.step===step&&m.completed)
 const weekPassed=(week:number)=>weeksEvidence.some(w=>w.week===week&&w.completed)
 const foundation:SkillNode[]=skillDefinitions.map(s=>{
  const row=missions.find(m=>m.step===s.step),eligible=Array.from({length:s.step-1},(_,i)=>i+1).every(missionPassed)
  const status=missionPassed(s.step)?'passed':!eligible?'locked':row?'retry':'ready'
  return {id:'mission-'+s.step,title:s.title,description:s.description,icon:foundationIcons[s.step-1],status,score:row?.score??null,attempts:row?.attempts??0,href:eligible?'/lab?step='+s.step:null,requirement:eligible?'Complete the official mission.':'Pass the previous missions first.'}
 })
 const foundationPassed=foundation.filter(n=>n.status==='passed').length
 const practical:SkillNode[]=weeks.slice(1).map(w=>{
  const row=weeksEvidence.find(a=>a.week===w.week),lesson=released.find(l=>l.week===w.week)
  const eligible=foundationPassed===6&&Array.from({length:w.week-2},(_,i)=>i+2).every(weekPassed)
  const status=weekPassed(w.week)?'passed':!eligible?'locked':!lesson?'awaiting-release':row?'retry':'ready'
  return {id:'week-'+w.week,title:w.title,description:w.deliverable,icon:weekIcons[w.week-2],status,score:row?.score??null,attempts:row?.attempts??0,href:eligible&&lesson?'/learn/week/'+w.week:null,requirement:!eligible?(foundationPassed!==6?'Pass all six foundation missions.':'Pass the previous weekly assignment.'):!lesson?'Waiting for instructor release.':'Submit the published practical assignment.'}
 })
 const practicalPassed=practical.filter(n=>n.status==='passed').length
 // Require all mission checks plus the formal rubric and safety flag; attendance is irrelevant.
 const masteryVerified=foundationPassed===6&&review?.mastered===true&&review.safety_ok===true&&review.score>=75
 const allEvidence=foundationPassed===6&&practicalPassed===7
 const achievements=[
  {id:'first-mission',title:'First mission',description:'Pass the problem-solving mission.',icon:'target',earned:missionPassed(1),kind:'Automatic check'},
  {id:'first-page',title:'First HTML page',description:'Pass the HTML structure and reflection checks in Mission 3.',icon:'code',earned:missionPassed(3),kind:'Automatic check'},
  {id:'security-basics',title:'Safety fundamentals',description:'Pass the secure development and AI mission.',icon:'shield',earned:missionPassed(4),kind:'Automatic check'},
  {id:'foundation',title:'Foundation complete',description:'Pass all six Week 1 missions.',icon:'checklist',earned:foundationPassed===6,kind:'Automatic checks'},
  {id:'reviewed-foundation',title:'Instructor-verified foundation',description:'Pass all six missions and the instructor rubric (75/100 or more, safety confirmed).',icon:'award',earned:masteryVerified,kind:'Instructor verified'},
  {id:'frontend',title:'Frontend evidence',description:'Pass the Week 2 practical assignment checks.',icon:'code',earned:weekPassed(2),kind:'Automatic check'},
  {id:'ai',title:'AI-assisted project evidence',description:'Pass the Week 3 assignment checks.',icon:'spark',earned:weekPassed(3),kind:'Automatic check'},
  {id:'course-evidence',title:'Course evidence complete',description:'Pass all six missions and seven weekly assignments. This is not a certificate.',icon:'portfolio',earned:allEvidence,kind:'Automatic checks'}
 ] as const
 const next=[...foundation,...practical].find(n=>n.status!=='passed')??null
 return {foundation,practical,foundationPassed,practicalPassed,totalPassed:foundationPassed+practicalPassed,masteryVerified,allEvidence,achievements,earned:achievements.filter(a=>a.earned).length,next,review}
}
export const skillStatusLabels:Record<SkillNode['status'],string>={'passed':'Checks passed','ready':'Ready','retry':'Retry available','locked':'Locked','awaiting-release':'Awaiting release'}
