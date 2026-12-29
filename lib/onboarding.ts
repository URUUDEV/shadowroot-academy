import {confirmationURL,signupSchema} from './auth-flow'
export const staffSignupSchema=signupSchema
export function onboardingDestination(flow:unknown){
 if(flow==='staff')return '/staff/register'
 if(flow==='free'||flow==='private')return '/workspace?programme='+flow
 return '/workspace'
}
export function onboardingCallback(app:string|undefined,flow:unknown){
 const base=confirmationURL(app)
 if(!base)return null
 return flow==='staff'||flow==='free'||flow==='private'?base+'?flow='+flow:base
}
