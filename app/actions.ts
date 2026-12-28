'use server'
import {redirect} from 'next/navigation'
import {z} from 'zod'
import {configured,supabase} from '@/lib/supabase/server'
import {requireUser,requireInstructor,requireLearner} from '@/lib/access'
const authSchema=z.object({email:z.string().email().max(254),password:z.string().min(12).max(128)})
const query=(path:string,message:string)=>redirect(path+(path.includes('?')?'&':'?')+'message='+encodeURIComponent(message))
export async function login(form:FormData){
  if(!configured()) query('/login','setup')
  const parsed=authSchema.safeParse(Object.fromEntries(form))
  if(!parsed.success) query('/login','invalid')
  const db=await supabase(), {error}=await db.auth.signInWithPassword(parsed.data!)
  if(error) query('/login','failed')
  redirect('/workspace')
}
export async function signup(form:FormData){
  if(!configured()) query('/login','setup')
  const parsed=authSchema.safeParse(Object.fromEntries(form))
  if(!parsed.success) query('/login','invalid')
  const app=process.env.NEXT_PUBLIC_APP_URL
  if(!app) query('/login','setup')
  const db=await supabase(), {error}=await db.auth.signUp({...parsed.data!,options:{emailRedirectTo:new URL('/auth/confirm',app).href}})
  if(error) {
    const code=typeof error.code==='string'&&/^[a-z0-9_]{1,80}$/.test(error.code)?error.code:'unknown'
    console.warn('academy.signup.rejected',{code,status:error.status??null})
    if(code==='email_address_not_authorized') query('/login','signup-email-restricted')
    if(code==='over_email_send_rate_limit'||code==='over_request_rate_limit'||error.status===429) query('/login','signup-rate-limited')
    if(code==='weak_password') query('/login','signup-password')
    if(code==='signup_disabled'||code==='email_provider_disabled'||code==='unexpected_failure'||(error.status??0)>=500) query('/login','signup-unavailable')
    query('/login','failed')
  }
  query('/login','verify')
}
export async function logout(){
  if(configured()){const db=await supabase();await db.auth.signOut()}
  redirect('/')
}
const application=z.object({display_name:z.string().trim().min(2).max(80),age_band:z.enum(['under18','adult']),programme:z.enum(['free','private']),experience:z.enum(['none','beginner','some']),goal:z.string().trim().min(10).max(1000),safety:z.literal('on'),privacy:z.literal('on')})
export async function submitApplication(form:FormData){
  const {db,user}=await requireUser()
  const parsed=application.safeParse(Object.fromEntries(form))
  if(!parsed.success) query('/apply','invalid')
  const {safety,privacy,...data}=parsed.data!
  const {error}=await db.from('applications').insert({...data,user_id:user.id,agreement_version:'2026-12-28-v1'})
  if(error) query('/apply','submission-failed')
  query('/apply','submitted')
}
export async function reviewApplication(form:FormData){
  const {db}=await requireInstructor()
  const parsed=z.object({id:z.string().uuid(),decision:z.enum(['approved','waitlisted','needs_info']),guardian:z.enum(['yes','no'])}).safeParse(Object.fromEntries(form))
  if(!parsed.success) query('/instructor?view=admissions','invalid')
  const {id,decision,guardian}=parsed.data!
  const {error}=await db.rpc('review_application',{p_id:id,p_decision:decision,p_guardian_verified:guardian==='yes'})
  if(error) query('/instructor?view=admissions','review-failed')
  query('/instructor?view=admissions','reviewed')
}
export async function submitEvidence(form:FormData){
  const {db,user}=await requireLearner()
  const p=z.object({reflection:z.string().trim().min(20).max(1500),code:z.string().max(25000)}).safeParse(Object.fromEntries(form))
  if(!p.success) query('/workspace?view=evidence','invalid-evidence')
  const {data:existing,error:lookupError}=await db.from('submissions').select('lesson_key').eq('user_id',user.id).eq('lesson_key','week-1').maybeSingle()
  if(lookupError) query('/workspace?view=evidence','save-failed')
  const {error}=existing?await db.from('submissions').update(p.data!).eq('user_id',user.id).eq('lesson_key','week-1'):await db.from('submissions').insert({user_id:user.id,lesson_key:'week-1',...p.data!})
  if(error) query('/workspace?view=evidence','save-failed')
  query('/workspace?view=evidence','saved')
}
