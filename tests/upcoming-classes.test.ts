import {describe,it,expect} from 'vitest'
import {upcomingClasses} from '../lib/upcoming-classes'
const now=Date.parse('2026-12-31T17:15:00Z')
const c=(id:string,starts_at:string,duration=30,status='scheduled')=>({id,starts_at,duration,status})
describe('learner class schedule',()=>{
 it('shows an in-progress orientation before future classes, hiding ended and cancelled sessions',()=>{
  const current=c('orientation','2026-12-31T17:00:00Z')
  const future=c('lesson','2027-01-04T17:00:00Z',90)
  expect(upcomingClasses([future,c('ended','2026-12-31T16:00:00Z'),current,c('cancelled','2027-01-01T17:00:00Z',30,'cancelled')],now)).toEqual([current,future])
 })
 it('ignores invalid dates and zero or negative durations, and excludes exact end time',()=>{
  expect(upcomingClasses([c('bad','invalid'),c('zero','2027-01-01T17:00:00Z',0),c('negative','2027-01-01T17:00:00Z',-5),c('ended','2026-12-31T16:45:00Z')],now)).toEqual([])
 })
 it('returns an empty list when no visible classes are scheduled',()=>expect(upcomingClasses([],now)).toEqual([]))
})
