import React from 'react'
import {describe,it,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {skillTree} from '../lib/skill-tree'
import {LearnerSkillTree} from '../components/skill-tree'
describe('learner skill tree interface',()=>{
 it('exposes only the accessible mission and displays locked achievements honestly',()=>{
  const html=renderToStaticMarkup(<LearnerSkillTree tree={skillTree([],[],[],null)}/>)
  expect(html).toContain('Your skill tree')
  expect(html).toContain('href="/lab?step=1"')
  expect(html).not.toContain('href="/lab?step=2"')
  expect(html).not.toContain('href="/learn/week/2"')
  expect(html).toContain('Instructor review pending')
  expect(html.match(/achievement-card achievement-locked/g)).toHaveLength(8)
  expect(html).toContain('not credentials')
 })
 it('visualizes evidence and distinguishes verified mastery from automated checks',()=>{
  const missions=Array.from({length:6},(_,i)=>({step:i+1,completed:true,score:100,attempts:1}))
  const html=renderToStaticMarkup(<LearnerSkillTree tree={skillTree(missions,[],[{week:2,title:'Frontend'}],{score:82,mastered:true,safety_ok:true})}/>)
  expect(html).toContain('Instructor-verified foundation')
  expect(html).toContain('href="/learn/week/2"')
  expect(html).not.toContain('href="/learn/week/3"')
  expect(html.match(/achievement-card achievement-earned/g)).toHaveLength(5)
 })
})
