import {z} from 'zod'
export const emailSchema=z.string().trim().email().max(254)
export const signinSchema=z.object({email:emailSchema,password:z.string().min(1).max(128)})
export const signupSchema=z.object({email:emailSchema,password:z.string().min(12).max(128)})
export type AuthFailure={code?:string,status?:number}
export function authCode(error:AuthFailure){return typeof error.code==='string'&&/^[a-z0-9_]{1,80}$/.test(error.code)?error.code:'unknown'}
export function loginFailure(error:AuthFailure){
 const code=authCode(error)
 if(code==='email_not_confirmed')return 'email-unconfirmed'
 if(code==='over_request_rate_limit'||error.status===429)return 'rate-limited'
 if(code==='email_provider_disabled'||(error.status??0)>=500||code==='unexpected_failure'||code==='request_timeout')return 'auth-unavailable'
 return 'signin-failed'
}
export function registrationFailure(error:AuthFailure){
 const code=authCode(error)
 if(code==='email_address_not_authorized')return 'signup-email-restricted'
 if(code==='over_email_send_rate_limit'||code==='over_request_rate_limit'||error.status===429)return 'signup-rate-limited'
 if(code==='weak_password')return 'signup-password'
 if(code==='signup_disabled'||code==='email_provider_disabled'||code==='unexpected_failure'||(error.status??0)>=500)return 'signup-unavailable'
 return 'signup-failed'
}
export function confirmationURL(app:string|undefined):string|null{
 if(!app)return null
 try{const url=new URL(app);if(url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)))return null;return new URL('/auth/confirm',url).href}catch{return null}
}
export function validConfirmationType(type:string|null):type is 'email'|'signup'{return type==='email'||type==='signup'}
// A user-editable onboarding preference, never a role or permission.
export const accountIntentSchema=z.enum(['free','private','instructor'])
export type AccountIntent=z.infer<typeof accountIntentSchema>
export const registrationSchema=signupSchema.extend({intent:accountIntentSchema})
export function accountIntent(metadata:unknown):AccountIntent|null {
 if(!metadata||typeof metadata!=='object')return null
 const r=accountIntentSchema.safeParse((metadata as Record<string,unknown>).academy_intent)
 return r.success?r.data:null
}
export function signupMetadata(intent:AccountIntent){return {academy_intent:intent}}
export function programmePreference(metadata:unknown):'free'|'private'{return accountIntent(metadata)==='private'?'private':'free'}
