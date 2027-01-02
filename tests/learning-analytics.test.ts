import {describe,it,expect} from 'vitest'
import {learningAnalytics,analyticsFilter,interventionFilter,matchesIntervention,type AnalyticsLearner} from '../lib/learning-analytics'
const l=(id:string,programme='free',active=true,cohort='C01'):AnalyticsLearner=>({user_id:id,learner_code:id,programme,active,cohort})
const date='2027-01-04T20:00:00Z'
const mission=(user_id:string,step:number,completed=true,attempts=1)=>({user_id,step,completed,attempts,score:completed?100:40,updated_at:date})
const week=(user_id:string,completed=true,feedback:string|null=null)=>({user_id,week:2,completed,attempts:2,score:completed?100:60,updated_at:date,feedback})
const all=(id:string)=>Array.from({length:6},(_,i)=>mission(id,i+1))
const released=[{week:2,title:'Frontend'}]
describe('learning support analytics',()=>{
 it('does not flag never-attempted work or count inactive or other-cohort learners',()=>{
  const [free,paid]=learningAnalytics({learners:[l('F'),l('P','private'),l('inactive','free',false),l('former','free',true,'C02')],missions:[mission('inactive',1),mission('former',1)],weeks:[],reviews:[],released})
  expect(free.active).toBe(1);expect(paid.active).toBe(1);expect(free.started).toBe(0)
  expect(free.supportLearners).toBe(0);expect(free.reviewItems).toBe(0)
  expect(free.topics[0]).toMatchObject({attempted:0,passed:0,retry:0})
 })
 it('isolates private and free topic counts and flags a repeated current retry only',()=>{
  const [free,paid]=learningAnalytics({learners:[l('F'),l('P','private')],missions:[mission('F',1,false,3),mission('F',2,false,4),mission('P',1,true,6)],weeks:[],reviews:[],released})
  expect(free.learners[0].interventions).toHaveLength(1)
  expect(free.learners[0].interventions[0]).toMatchObject({kind:'retry',repeated:true,href:'/instructor/mastery#learner-F'})
  expect(paid.supportLearners).toBe(0);expect(paid.topics[0]).toMatchObject({passed:1,retry:0})
  expect(free.topics[0]).toMatchObject({passed:0,retry:1})
 })
 it('queues an actual foundation assessment after 6 passes but not before',()=>{
  const [free]=learningAnalytics({learners:[l('F'),l('G')],missions:[...all('F'),mission('G',1)],weeks:[],reviews:[],released})
  expect(free.reviewItems).toBe(1);expect(free.learners[0].interventions[0].kind).toBe('assessment')
  expect(free.learners[1].interventions).toEqual([])
 })
 it('queues latest assignment feedback only if missing, and clears it when recorded',()=>{
  const input={learners:[l('F')],missions:all('F'),weeks:[week('F')],reviews:[{user_id:'F',score:85,mastered:true,safety_ok:true}],released}
  expect(learningAnalytics(input)[0].reviewItems).toBe(1)
  expect(learningAnalytics({...input,weeks:[week('F',true,'Good test notes')]} )[0].reviewItems).toBe(0)
  expect(learningAnalytics({...input,released:[]})[0].reviewItems).toBe(0)
 })
 it('uses existing instructor findings for practice and keeps filter logic predictable',()=>{
  const [free]=learningAnalytics({learners:[l('F')],missions:all('F'),weeks:[],reviews:[{user_id:'F',score:70,mastered:false,safety_ok:true}],released})
  expect(free.supportLearners).toBe(1);expect(free.learners[0].lastSaved).toBe(date)
  expect(analyticsFilter('private')).toBe('private');expect(analyticsFilter('unknown')).toBe('all')
  expect(interventionFilter('review')).toBe('review')
  expect(matchesIntervention('practice','review')).toBe(false);expect(matchesIntervention('feedback','review')).toBe(true)
 })
})
