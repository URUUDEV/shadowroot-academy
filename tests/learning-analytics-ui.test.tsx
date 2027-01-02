import React from 'react'
import {describe,it,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {InstructorAnalytics} from '../components/instructor-analytics'
import {learningAnalytics} from '../lib/learning-analytics'
const groups=learningAnalytics({learners:[{user_id:'free-user',learner_code:'FREE-TEST',programme:'free',active:true,cohort:'C01'},{user_id:'private-user',learner_code:'PRIVATE-TEST',programme:'private',active:true,cohort:'C01'}],missions:[{user_id:'free-user',step:1,completed:false,score:40,attempts:3,updated_at:'2027-01-04T20:00:00Z'}],weeks:[],reviews:[],released:[]})
describe('instructor analytics UI',()=>{
 it('shows actionable evidence and no fabricated action for the unstarted private learner',()=>{
  const html=renderToStaticMarkup(<InstructorAnalytics groups={groups} track="all" view="all"/>)
  expect(html).toContain('FREE-TEST');expect(html).toContain('PRIVATE-TEST')
  expect(html).toContain('Repeated attempts');expect(html).toContain('No recorded attempts')
  expect(html).toContain('href="/instructor/mastery#learner-free-user"')
  expect(html).toContain('No messages are sent automatically')
 })
 it('keeps free records out of the private-filter view and filters support actions from the review queue',()=>{
  const privateHtml=renderToStaticMarkup(<InstructorAnalytics groups={groups} track="private" view="all"/>)
  expect(privateHtml).not.toContain('FREE-TEST');expect(privateHtml).toContain('PRIVATE-TEST')
  const reviewHtml=renderToStaticMarkup(<InstructorAnalytics groups={groups} track="free" view="review"/>)
  expect(reviewHtml).not.toContain('Repeated attempts');expect(reviewHtml).toContain('No matching evidence-based actions')
 })
})
