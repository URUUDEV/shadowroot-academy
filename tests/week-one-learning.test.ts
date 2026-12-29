import {describe,it,expect} from 'vitest'
import {missions} from '../lib/curriculum'
import {missionGuides,simulateRequest} from '../lib/week-one-learning'
describe('Week 1 teaching guides',()=>{
 it('provides a measurable goal, worked example, practice and reflection for every mission in order',()=>{
  expect(missionGuides.map(g=>g.id)).toEqual(missions.map(m=>m.id))
  for(const g of missionGuides){expect(g.goal.length).toBeGreaterThan(20);expect(g.explanation.length).toBeGreaterThan(35);expect(g.example.length).toBeGreaterThan(35);expect(g.steps.length).toBeGreaterThanOrEqual(2);expect(g.check.length).toBeGreaterThan(20);expect(g.hint.length).toBeGreaterThan(20)}
 })
})
describe('fictional web request teaching simulation',()=>{
 it('returns an owner’s fictional task only for the authorized viewer',()=>{
  expect(simulateRequest('owner','read')).toMatchObject({status:200,task:'Prepare club welcome poster',databaseVisited:true})
 })
 it('blocks another learner from reading or modifying the task before reaching the database',()=>{
  for(const action of ['read','edit'] as const)expect(simulateRequest('other',action)).toMatchObject({status:403,task:null,databaseVisited:false})
 })
 it('requires sign-in before attempting access',()=>{
  expect(simulateRequest('guest','read')).toMatchObject({status:401,task:null,databaseVisited:false})
 })
 it('shows an authorized update without changing the original fictional record permanently',()=>{
  expect(simulateRequest('owner','edit')).toMatchObject({status:200,task:'Poster completed',databaseVisited:true})
  expect(simulateRequest('owner','read').task).toBe('Prepare club welcome poster')
 })
})
