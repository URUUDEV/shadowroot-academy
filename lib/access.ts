import 'server-only'
import {redirect} from 'next/navigation'
import {configured,supabase} from './supabase/server'
export async function requireUser(){
  if(!configured()) redirect('/login?message=setup')
  const db=await supabase()
  const {data:{user},error}=await db.auth.getUser()
  if(error||!user) redirect('/login')
  return {db,user}
}
export async function requireInstructor(){
  const {db,user}=await requireUser()
  const {data:role}=await db.from('instructors').select('user_id').eq('user_id',user.id).maybeSingle()
  if(!role) redirect('/workspace')
  const {data,error}=await db.auth.mfa.getAuthenticatorAssuranceLevel()
  if(error||data?.currentLevel!=='aal2') redirect('/security')
  return {db,user}
}
export async function requireLearner(){
  const {db,user}=await requireUser()
  const {data:enrollment,error}=await db.from('enrollments').select('programme,cohort,learner_code,active').eq('user_id',user.id).maybeSingle()
  if(error||!enrollment||!enrollment.active) redirect('/workspace?message=admission-required')
  return {db,user,enrollment}
}
