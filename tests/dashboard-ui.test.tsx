import {describe,it,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {LearnerDashboard,type LearnerDashboardProps} from '../components/learner-dashboard'
import {InstructorDashboard} from '../components/instructor-dashboard'
import {progressPercent,classDateParts,sessionInProgress} from '../lib/dashboard-display'
import {mobileNavigation,workspaceNavigation} from '../lib/workspace-navigation'
const props:LearnerDashboardProps={identity:{displayName:'Test Learner',firstName:'Test',initials:'TL'},programme:'free',learnerCode:'TEST-001',rows:[],missions:0,readiness:2,action:{title:'Complete your readiness checks',detail:'Finish setup',href:'/start'},session:{id:'fixture',title:'How Web Apps Work',starts_at:'2027-01-04T17:00:00Z',duration:90,shared_orientation:false},sessionError:false,review:null,reviewError:false,nextWeek:null,courseFeedback:[]}
describe('action-first dashboard',()=>{
 it('uses the existing next action and real class destination, with known locked missions',()=>{
  const html=renderToStaticMarkup(<LearnerDashboard {...props}/>)
  expect(html).toContain('Welcome back,')
  expect(html).toContain('Complete your readiness checks')
  expect(html).toContain('href="/start"')
  expect(html).toContain('href="/live/fixture"')
  expect(html).toContain('19:00 CAT')
  expect(html).toContain('href="/lab?step=1"')
  expect(html).not.toContain('href="/lab?step=2"')
  expect(html).not.toContain('href="/mentorship"')
 })
 it('does not present missing records as zero, nor release an unavailable lesson',()=>{
  const html=renderToStaticMarkup(<LearnerDashboard {...props} programme="private" missions={null} readiness={null} action={null} sessionError reviewError session={undefined}/>)
  expect(html).toContain('Progress unavailable')
  expect(html).toContain('Schedule unavailable')
  expect(html).not.toContain('href="/lab?step=1"')
  expect(html).not.toContain('href="/learn/week/2"')
  expect(html).not.toContain('aria-valuenow="0"')
  expect(html).toContain('href="/mentorship"')
 })
 it('has a real interpreter for CAT date and progress data',()=>{
  expect(classDateParts('2027-01-03T22:30:00Z')).toEqual({day:'04',month:'Jan',weekday:'Monday',time:'00:30 CAT'})
  expect(progressPercent(null,6)).toBeNull();expect(progressPercent(5,6)).toBe(83);expect(progressPercent(12,6)).toBe(100)
  expect(sessionInProgress(props.session!.starts_at,90,Date.parse('2027-01-04T17:20:00Z'))).toBe(true)
  expect(sessionInProgress(props.session!.starts_at,90,Date.parse('2027-01-04T18:30:00Z'))).toBe(false)
 })
 it('renders instructor operational shortcuts with unavailable counts distinguished',()=>{
  const html=renderToStaticMarkup(<InstructorDashboard pending={null} free={5} privateCount={2} evidence={0} firstLesson={null} orientation={null} scheduleError={false}/>)
  expect(html).toContain('Unavailable');expect(html).toContain('5 / 10');expect(html).toContain('href="/instructor/operations"');expect(html).toContain('href="/instructor/plans"')
 })
 it('mobile quick links are role-scoped subsets of the existing navigation',()=>{
  for(const [instructor,applicant,programme] of [[true,false,'free'],[false,true,'free'],[false,false,'free'],[false,false,'private']] as const){
   const all=workspaceNavigation(instructor,applicant,programme).flatMap(g=>g.items).map(i=>i.href)
   const quick=mobileNavigation(instructor,applicant,programme)
   expect(quick.length).toBeGreaterThanOrEqual(3);expect(quick.every(i=>all.includes(i.href))).toBe(true)
  }
  expect(mobileNavigation(false,false,'free').some(i=>i.href==='/mentorship')).toBe(false)
  expect(mobileNavigation(false,false,'private').some(i=>i.href==='/mentorship')).toBe(true)
 })
})
