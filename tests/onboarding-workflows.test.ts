import {describe,expect,it} from 'vitest'
import {onboardingDestination,onboardingCallback,staffSignupSchema} from '../lib/onboarding'
describe('onboarding routes',()=>{
 it('allows only fixed destinations and never accepts arbitrary redirects',()=>{
  expect(onboardingDestination('staff')).toBe('/staff/register')
  expect(onboardingDestination('private')).toBe('/workspace?programme=private')
  expect(onboardingDestination('free')).toBe('/workspace?programme=free')
  for(const bad of ['https://evil.example','//evil.example','/instructor','admin',null]) expect(onboardingDestination(bad)).toBe('/workspace')
 })
 it('constructs a trusted callback with a narrow workflow',()=>{
  expect(onboardingCallback('https://academy.example','staff')).toBe('https://academy.example/auth/confirm?flow=staff')
  expect(onboardingCallback('https://academy.example','//evil.example')).toBe('https://academy.example/auth/confirm')
  expect(onboardingCallback('ftp://academy.example','staff')).toBeNull()
 })
 it('validates staff credentials without accepting role input',()=>{
  expect(staffSignupSchema.safeParse({email:'owner@example.com',password:'a-strong-password',role:'instructor'}).success).toBe(true)
  expect(staffSignupSchema.safeParse({email:'owner@example.com',password:'a-strong-password',role:'instructor'}).data).not.toHaveProperty('role')
 })
})
