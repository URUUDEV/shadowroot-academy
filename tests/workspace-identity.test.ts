import {describe,it,expect} from 'vitest'
import {workspaceIdentity} from '../lib/workspace-identity'
import {workspaceNavigation,isNavigationActive} from '../lib/workspace-navigation'
describe('workspace identity and navigation',()=>{
 it('uses the supplied registered name without inferring an email identity',()=>{
  expect(workspaceIdentity('  Chanda   Mulenga ')).toEqual({displayName:'Chanda Mulenga',firstName:'Chanda',initials:'CM'})
  expect(workspaceIdentity('Mwansa')).toEqual({displayName:'Mwansa',firstName:'Mwansa',initials:'M'})
  expect(workspaceIdentity('   ')).toBeNull();expect(workspaceIdentity(null)).toBeNull()
  expect(workspaceIdentity('Élise  Kamanga')?.initials).toBe('ÉK')
 })
 it('strips control and bidi formatting characters',()=>{expect(workspaceIdentity('  A\u202e B\n ')?.displayName).toBe('A B')})
 it('preserves all approved learner routes and separates private mentorship and staff',()=>{
  const free=workspaceNavigation(false,false,'free').flatMap(g=>g.items),paid=workspaceNavigation(false,false,'private').flatMap(g=>g.items)
  expect(free).toHaveLength(19);expect(paid).toHaveLength(20);expect(new Set(free.map(i=>i.href)).size).toBe(19)
  expect(free.some(i=>i.href==='/mentorship')).toBe(false);expect(paid.some(i=>i.href==='/mentorship')).toBe(true)
  expect(workspaceNavigation(true,false).flatMap(g=>g.items)).toHaveLength(21)
  expect(free.some(i=>i.href==='/instructor/analytics')).toBe(false);expect(paid.some(i=>i.href==='/instructor/analytics')).toBe(false)
  expect(workspaceNavigation(false,true).flatMap(g=>g.items).map(i=>i.href)).toEqual(['/workspace','/apply','/demo/index.html'])
 })
 it('keeps active states for nested lesson/classroom routes and distinct query views',()=>{
  expect(isNavigationActive('/learn','/learn/week/2',null)).toBe(true)
  expect(isNavigationActive('/live','/live/fake-room',null)).toBe(true)
  expect(isNavigationActive('/workspace','/workspace','evidence')).toBe(false)
  expect(isNavigationActive('/workspace?view=evidence','/workspace','evidence')).toBe(true)
  expect(isNavigationActive('/instructor','/instructor/classroom',null)).toBe(false)
  expect(isNavigationActive('/instructor/operations','/instructor/operations','followup')).toBe(true)
 })
})
