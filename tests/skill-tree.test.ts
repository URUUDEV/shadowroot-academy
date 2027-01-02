import {describe,it,expect} from 'vitest'
import {skillTree} from '../lib/skill-tree'
const missions=Array.from({length:6},(_,i)=>({step:i+1,completed:true,score:100,attempts:1}))
const weeks=Array.from({length:7},(_,i)=>({week:i+2,completed:true,score:100,attempts:1}))
const released=weeks.map(w=>({week:w.week,title:'Lesson '+w.week}))
describe('evidence-based skill tree',()=>{
 it('starts with only the first mission accessible and no awards',()=>{
  const t=skillTree([],[],[],null)
  expect(t.totalPassed).toBe(0);expect(t.earned).toBe(0)
  expect(t.foundation[0].href).toBe('/lab?step=1')
  expect(t.foundation.slice(1).every(n=>n.href===null&&n.status==='locked')).toBe(true)
  expect(t.practical.every(n=>n.href===null&&n.status==='locked')).toBe(true)
 })
 it('does not count failed or duplicate attempts as separate accomplishments',()=>{
  const failed={step:2,completed:false,score:50,attempts:20}
  const t=skillTree([missions[0],missions[0],failed],[],released,null)
  expect(t.totalPassed).toBe(1);expect(t.earned).toBe(1)
  expect(t.next?.status).toBe('retry');expect(t.next?.href).toBe('/lab?step=2')
  expect(t.foundation[2].href).toBeNull()
 })
 it('does not open a future published week until earlier evidence passes',()=>{
  const t=skillTree(missions,[],released,null)
  expect(t.practical[0].href).toBe('/learn/week/2')
  expect(t.practical[1].href).toBeNull()
  expect(t.next?.id).toBe('week-2')
 })
 it('distinguishes an instructor release from an incomplete prerequisite',()=>{
  const t=skillTree(missions,[],[],null)
  expect(t.practical[0].status).toBe('awaiting-release')
  expect(t.practical[1].status).toBe('locked')
  expect(t.practical[0].href).toBeNull()
 })
 it('requires complete foundations and passing assessment with verified safety for mastery',()=>{
  expect(skillTree(missions,[],[],null).masteryVerified).toBe(false)
  expect(skillTree(missions,[],[],{score:90,mastered:true,safety_ok:false}).masteryVerified).toBe(false)
  expect(skillTree(missions,[],[],{score:74,mastered:true,safety_ok:true}).masteryVerified).toBe(false)
  expect(skillTree(missions.slice(0,5),[],[],{score:90,mastered:true,safety_ok:true}).masteryVerified).toBe(false)
  expect(skillTree(missions,[],[],{score:75,mastered:true,safety_ok:true}).masteryVerified).toBe(true)
 })
 it('counts later assignment evidence without claiming instructor mastery or certificate eligibility',()=>{
  const t=skillTree(missions,weeks,released,null)
  expect(t.totalPassed).toBe(13);expect(t.allEvidence).toBe(true);expect(t.next).toBeNull()
  expect(t.earned).toBe(7)
  expect(t.achievements.find(a=>a.id==='reviewed-foundation')?.earned).toBe(false)
  expect(t.achievements.find(a=>a.id==='course-evidence')?.description).toContain('not a certificate')
 })
})
