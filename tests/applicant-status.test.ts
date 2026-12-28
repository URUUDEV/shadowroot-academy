import {describe,it,expect} from 'vitest'
import {applicantState,applicantCopy} from '../lib/applicant-status'
describe('application status is not enrollment',()=>{
 it('shows unfinished and submitted application status without treating them as active',()=>{
  expect(applicantState(null,false)).toBe('not-started')
  expect(applicantState('pending',false)).toBe('pending')
  expect(applicantState('needs_info',false)).toBe('needs_info')
  expect(applicantState('waitlisted',false)).toBe('waitlisted')
 })
 it('does not treat an approved application without active enrollment as active access',()=>{
  expect(applicantState('approved',false)).toBe('approved')
  expect(applicantCopy.approved.label).toBe('Awaiting activation')
  expect(applicantState('approved',true)).toBe('inactive')
 })
 it('fails closed for an unrecognized status',()=>{expect(applicantState('unknown-status',false)).toBe('unknown')})
})
