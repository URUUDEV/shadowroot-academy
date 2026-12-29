import {describe,expect,it} from 'vitest'
import {launchClassStatus} from '../lib/launch-readiness'
const row=(starts_at:string, programme='free',status='scheduled',title='Cohort orientation')=>({starts_at,programme,status,title})
describe('launch class readiness',()=>{
 it('does not treat a private meeting or cancelled class as the free cohort orientation',()=>{
  expect(launchClassStatus([row('2026-12-31T17:00:00Z','private'),row('2026-12-31T17:00:00Z','free','cancelled')]).orientation).toBeNull()
 })
 it('uses the CAT day and distinguishes orientation from first lesson',()=>{
  const a=row('2026-12-30T22:00:00Z'), b=row('2027-01-04T17:00:00Z','free','scheduled','Week 1 lesson')
  expect(launchClassStatus([a,b])).toEqual({orientation:a,firstLesson:b})
 })
 it('does not match events on another CAT day or invalid dates',()=>{
  expect(launchClassStatus([row('2026-12-31T22:01:00Z'),row('not-a-date')])).toEqual({orientation:null,firstLesson:null})
 })
})
