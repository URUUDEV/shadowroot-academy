'use server'
import {requireUser} from '@/lib/access'
import {discardPendingFactor,startFactor,verifyFactor,verifiedInstructorSession,type MfaProvider} from '@/lib/mfa-flow'
import {z} from 'zod'
const unavailable={ok:false as const,message:'Unable to verify your instructor role. Sign in again or retry.'}
async function instructorContext(){
 const {db,user}=await requireUser()
 const {data,error}=await db.from('instructors').select('user_id').eq('user_id',user.id).maybeSingle()
 if(error||!data)return null
 // Every action uses server-owned cookies and the caller's scoped session.
 const provider:MfaProvider={
  listFactors:()=>db.auth.mfa.listFactors(),
  enroll:p=>db.auth.mfa.enroll(p),
  challengeAndVerify:p=>db.auth.mfa.challengeAndVerify(p),
  unenroll:p=>db.auth.mfa.unenroll(p)
 }
 return {db,user,provider}
}
export async function enrollInstructorAuthenticator(){
 const ctx=await instructorContext()
 if(!ctx)return unavailable
 return startFactor(ctx.provider)
}
export async function discardInstructorPending(id:string){
 if(!z.string().uuid().safeParse(id).success)return unavailable
 const ctx=await instructorContext()
 if(!ctx)return unavailable
 const {data,error}=await ctx.db.auth.getClaims()
 // This operation is exclusively for interrupted first-time setup at AAL1.
 // Supabase also requires AAL2 to remove a verified factor; no verified removal here.
 if(error||data?.claims?.sub!==ctx.user.id||data?.claims?.aal!=='aal1')return unavailable
 return discardPendingFactor(ctx.provider,id)
}
export async function verifyInstructorAuthenticator(id:string,code:string){
 if(!z.string().uuid().safeParse(id).success||typeof code!=='string')return unavailable
 const ctx=await instructorContext()
 if(!ctx)return unavailable
 const result=await verifyFactor(ctx.provider,id,code)
 if(!result.ok)return result
 const {data,error}=await ctx.db.auth.getClaims()
 if(!verifiedInstructorSession(ctx.user.id,data?.claims,error))
  return {ok:false as const,message:'Verification completed but your secure session could not be confirmed. Refresh security settings; if needed, sign in again.'}
 return {ok:true as const}
}
