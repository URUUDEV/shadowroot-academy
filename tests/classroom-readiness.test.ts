import {describe,expect,it} from 'vitest'
import {classroomSnapshot,knownReadiness,passedMissions,learnerNextAction,orientationStatus} from '../lib/classroom-readiness'
const now=Date.parse('2027-01-02T08:00:00Z')
const free={user_id:'f',learner_code:'FREE001',programme:'free',active:true,cohort:'C01',created_at:'2026-12-31T12:00:00Z'}
const paid={...free,user_id:'p',learner_code:'PRIV001',programme:'private'}
const other={...paid,user_id:'o',learner_code:'PRIV002'}
const orientation={id:'orientation',title:'Orientation',programme:'free',learner_user_id:null,shared_orientation:true,starts_at:'2027-01-01T17:00:00Z',duration:30,status:'scheduled'}
const group={...orientation,id:'group',title:'First class',shared_orientation:false,starts_at:'2027-01-04T17:00:00Z',duration:90}
const individual={...group,id:'private',programme:'private',learner_user_id:'p'}
describe('classroom readiness',()=>{
 it('counts only unique valid completed checks and mission steps',()=>{
  expect(knownReadiness([{item:'device',completed:true},{item:'device',completed:true},{item:'rules',completed:false},{item:'extra',completed:true}])).toEqual(['device'])
  expect(passedMissions([{step:1,completed:true},{step:1,completed:true},{step:7,completed:true},{step:2,completed:false}])).toEqual([1])
 })
 it('distinguishes missed, unrecorded and later admission',()=>{
  expect(orientationStatus(free,orientation,[],now)).toBe('unrecorded')
  expect(orientationStatus(free,orientation,[{class_id:'orientation',user_id:'f',status:'absent'}],now)).toBe('missed')
  expect(orientationStatus(free,orientation,[{class_id:'orientation',user_id:'f',status:'late'}],now)).toBe('attended')
  expect(orientationStatus({...free,created_at:'2027-01-02T01:00:00Z'},orientation,[],now)).toBe('joined-later')
 })
 it('separates groups, never counts future attendance, and assigns private session only to intended learner',()=>{
  const rows=classroomSnapshot({learners:[free,paid,other,{...free,user_id:'inactive',active:false}],checks:[],progress:[],reviews:[],plans:[],attendance:[{class_id:'orientation',user_id:'f',status:'present'}],classes:[orientation,group,individual]},now)
  expect(rows.map(r=>r.user_id)).toEqual(['f','p','o'])
  expect(rows[0].nextClass?.id).toBe('group')
  expect(rows[0].missingAttendance).toEqual([])
  expect(rows[1].nextClass?.id).toBe('private')
  expect(rows[1].missingAttendance.map(c=>c.id)).toEqual(['orientation'])
  expect(rows[2].nextClass).toBeUndefined()
  expect(rows[2].privateSessionNeeded).toBe(true)
 })
 it('checks mastery only after all six missions, and review does not unlock a lesson',()=>{
  const rows=classroomSnapshot({learners:[free],checks:[],progress:[1,2,3,4,5,6].map(step=>({user_id:'f',step,completed:true})),reviews:[],plans:[],attendance:[],classes:[group]},now)
  expect(rows[0].reviewDue).toBe(true)
  expect(learnerNextAction({ready:5,missions:6,programme:'free',reviewed:false,hasPlan:false,nextWeek:null}).href).toBe('/workspace?view=evidence')
  expect(learnerNextAction({ready:5,missions:6,programme:'free',reviewed:true,hasPlan:false,nextWeek:null}).href).toBe('/learn')
 })
 it('prioritizes readiness and private plan, and never recommends an unreleased week',()=>{
  expect(learnerNextAction({ready:3,missions:0,programme:'private',reviewed:false,hasPlan:false,nextWeek:null}).href).toBe('/start')
  expect(learnerNextAction({ready:5,missions:6,programme:'private',reviewed:true,hasPlan:false,nextWeek:3}).href).toBe('/mentorship')
  expect(learnerNextAction({ready:5,missions:6,programme:'free',reviewed:true,hasPlan:false,nextWeek:2}).href).toBe('/learn/week/2')
  expect(learnerNextAction({ready:5,missions:6,programme:'free',reviewed:true,mastered:false,hasPlan:false,nextWeek:2}).href).toBe('#week-one-feedback')
 })
})
