import {describe,it,expect} from 'vitest'
import {signinSchema,signupSchema,loginFailure,registrationFailure,confirmationURL,validConfirmationType,authCode} from '../lib/auth-flow'
describe('authentication flow validation and recovery',()=>{
 it('allows an existing shorter password at login without weakening new signup policy',()=>{
  expect(signinSchema.safeParse({email:' learner@example.com ',password:'oldpass!'}).success).toBe(true)
  expect(signupSchema.safeParse({email:'learner@example.com',password:'oldpass!'}).success).toBe(false)
  expect(signupSchema.safeParse({email:'learner@example.com',password:'long-test-password'}).success).toBe(true)
 })
 it('handles invalid credentials without disclosing whether an email exists',()=>{
  expect(loginFailure({code:'invalid_credentials',status:400})).toBe('signin-failed')
  expect(loginFailure({code:'user_not_found',status:400})).toBe('signin-failed')
 })
 it('maps confirmation and rate errors to clear recovery paths',()=>{
  expect(loginFailure({code:'email_not_confirmed'})).toBe('email-unconfirmed')
  expect(registrationFailure({code:'email_address_not_authorized'})).toBe('signup-email-restricted')
  expect(registrationFailure({status:429})).toBe('signup-rate-limited')
  expect(registrationFailure({status:500})).toBe('signup-unavailable')
 })
 it('uses a configured HTTPS callback and accepts only the signup confirmation types',()=>{
  expect(confirmationURL('https://academy.example.com')).toBe('https://academy.example.com/auth/confirm')
  expect(confirmationURL('javascript:alert(1)')).toBeNull()
  expect(validConfirmationType('signup')).toBe(true)
  expect(validConfirmationType('email')).toBe(true)
  expect(validConfirmationType('recovery')).toBe(false)
 })
 it('does not emit arbitrary error values as diagnostic codes',()=>{expect(authCode({code:'someone@example.com'})).toBe('unknown')})
})
