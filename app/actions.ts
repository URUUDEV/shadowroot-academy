'use server'
import {redirect} from 'next/navigation'
import {z} from 'zod'
import {configured,supabase,googleProviderEnabled} from '@/lib/supabase/server'
import {requireUser,requireInstructor,requireLearner} from '@/lib/access'
import {authCode,confirmationURL,emailSchema,loginFailure,registrationFailure,signinSchema,registrationSchema,signupMetadata} from '@/lib/auth-flow'
import {onboardingCallback,staffSignupSchema} from '@/lib/onboarding'
const query=(path:string,message:string)=>redirect(path+(path.includes('?')?'&':'?')+'message='+encodeURIComponent(message))
export async function login(form:FormData){
  if(!configured()) query('/login','setup')
  const parsed=signinSchema.safeParse(Object.fromEntries(form))
  if(!parsed.success) query('/login','invalid-login')
  const db=await supabase(), {data,error}=await db.auth.signInWithPassword(parsed.data!)
  if(error){
    console.warn('academy.signin.rejected',{code:authCode(error),status:error.status??null})
    query('/login',loginFailure(error))
  }
  if(!data.session) query('/login','auth-unavailable')
  redirect('/workspace')
}
export async function signup(form:FormData){
  const path='/login?mode=signup'
  if(!configured()) query(path,'setup')
  const parsed=registrationSchema.safeParse(Object.fromEntries(form))
  if(!parsed.success) query(path,'invalid-signup')
  const callback=confirmationURL(process.env.NEXT_PUBLIC_APP_URL)
  if(!callback) query(path,'setup')
  const {intent,email,password}=parsed.data!
  const db=await supabase(), {data,error}=await db.auth.signUp({email,password,options:{emailRedirectTo:callback!,data:signupMetadata(intent)}})
  if(error) {
    console.warn('academy.signup.rejected',{code:authCode(error),status:error.status??null})
    query(path,registrationFailure(error))
  }
  if(data.session) redirect('/workspace')
  query('/login?mode=verify','verify')
}
export async function resendConfirmation(form:FormData){
  const staff=form.get('flow')==='staff'
  const path=staff?'/staff/register?mode=verify':'/login?mode=verify'
  if(!configured()) query(path,'setup')
  const email=emailSchema.safeParse(form.get('email'))
  if(!email.success) query(path,'invalid-email')
  const callback=onboardingCallback(process.env.NEXT_PUBLIC_APP_URL,staff?'staff':null)
  if(!callback) query(path,'setup')
  const db=await supabase()
  const {error}=await db.auth.resend({type:'signup',email:email.data!,options:{emailRedirectTo:callback!}})
  if(error){
    console.warn('academy.resend.rejected',{code:authCode(error),status:error.status??null})
    const message=registrationFailure(error)
    if(message==='signup-rate-limited'||message==='signup-email-restricted'||message==='signup-unavailable')query(path,message)
  }
  // Do not reveal whether an account exists.
  query(path,'resent')
}

export async function googleLogin(form:FormData){
 const flow=form.get('flow')
 const path=flow==='staff'?'/staff/register':'/login'
 if(!configured()) query(path,'setup')
 if(!await googleProviderEnabled())query(path,'google-unavailable')
 const callback=onboardingCallback(process.env.NEXT_PUBLIC_APP_URL,flow)
 if(!callback) query(path,'setup')
 const db=await supabase()
 const {data,error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:callback!,queryParams:{prompt:'select_account'}}})
 if(error||!data.url) query(path,'google-unavailable')
 redirect(data.url!)
}
export async function staffIdentity(form:FormData){
 const path='/staff/register'
 if(!configured())query(path,'setup')
 const mode=form.get('mode')
 const parsed=(mode==='signup'?staffSignupSchema:signinSchema).safeParse(Object.fromEntries(form))
 if(!parsed.success)query(path,'invalid')
 const db=await supabase()
 if(mode==='signup'){
  const callback=onboardingCallback(process.env.NEXT_PUBLIC_APP_URL,'staff')
  if(!callback)query(path,'setup')
  const {data,error}=await db.auth.signUp({...parsed.data!,options:{emailRedirectTo:callback!}})
  if(error)query(path,registrationFailure(error))
  if(!data.session)query(path,'verify')
 }else{
  const {data,error}=await db.auth.signInWithPassword(parsed.data!)
  if(error||!data.session)query(path,error?loginFailure(error):'auth-unavailable')
 }
 redirect(path)
}
export async function acceptStaffInvitation(){
 const {db}=await requireUser()
 const {data,error}=await db.rpc('claim_instructor_invitation')
 if(error||data!==true)query('/staff/register','not-approved')
 redirect('/security')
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
  query('/workspace','application-submitted')
}
export async function reviewApplication(form:FormData){
  const {db}=await requireInstructor()
  const parsed=z.object({id:z.string().uuid(),decision:z.enum(['approved','waitlisted','needs_info']),guardian:z.enum(['yes','no']),payment:z.enum(['yes','no']).optional()}).safeParse(Object.fromEntries(form))
  if(!parsed.success) query('/instructor?view=admissions','invalid')
  const {id,decision,guardian,payment}=parsed.data!
  const {error}=await db.rpc('review_application_with_payment',{p_id:id,p_decision:decision,p_guardian_verified:guardian==='yes',p_payment_confirmed:payment==='yes'})
  if(error) query('/instructor?view=admissions',error.message.includes('Payment must be confirmed')?'payment-required':error.message.includes('Cohort is full')?'cohort-full':error.message.includes('Guardian consent')?'guardian-required':'review-failed')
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
export async function markLearningTask(form:FormData){
 const {db}=await requireLearner()
 const p=z.object({step:z.coerce.number().int().min(1).max(6),answer:z.coerce.number().int().min(0).max(3),reflection:z.string().trim().min(20).max(1500),code:z.string().max(25000)}).safeParse(Object.fromEntries(form))
 if(!p.success){const step=z.coerce.number().int().min(1).max(6).safeParse(form.get('step'));query(step.success?'/lab?step='+step.data:'/lab','invalid')}
 const {step,answer,reflection,code}=p.data!
 const {error}=await db.rpc('mark_learning_task',{p_step:step,p_answer:answer,p_reflection:reflection,p_code:code})
 query('/lab?step='+step,error?'mark-failed':'marked')
}
export async function scheduleClass(form:FormData){
 const {db}=await requireInstructor()
 const p=z.object({audience:z.string().min(1),title:z.string().trim().min(3).max(100),starts:z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),duration:z.coerce.number().int().min(15).max(120),join_url:z.string().trim().regex(/^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/)}).safeParse(Object.fromEntries(form))
 if(!p.success) query('/instructor/classes','invalid')
 const {audience,title,starts,duration,join_url}=p.data!
 const startsAt=new Date(starts+'+02:00')
 if(!Number.isFinite(startsAt.getTime())||startsAt<=new Date()||(audience!=='free'&&!z.string().uuid().safeParse(audience).success))query('/instructor/classes','invalid')
 const {error}=await db.from('live_classes').insert({programme:audience==='free'?'free':'private',learner_user_id:audience==='free'?null:audience,title,starts_at:startsAt.toISOString(),duration,join_url})
 query('/instructor/classes',error?'failed':'scheduled')
}
export async function cancelClass(form:FormData){
 const {db}=await requireInstructor()
 const id=z.string().uuid().safeParse(form.get('id'))
 if(!id.success)query('/instructor/classes','invalid')
 const {error}=await db.from('live_classes').update({status:'cancelled'}).eq('id',id.data!)
 query('/instructor/classes',error?'failed':'cancelled')
}
