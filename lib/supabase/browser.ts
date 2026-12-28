'use client'
import {createBrowserClient} from '@supabase/ssr'
import {verifiedInstructorSession,type MfaProvider} from '@/lib/mfa-flow'
export function browserAuth(){
 const db=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)
 const provider:MfaProvider={
  listFactors:()=>db.auth.mfa.listFactors(),
  enroll:p=>db.auth.mfa.enroll(p),
  challengeAndVerify:p=>db.auth.mfa.challengeAndVerify(p),
  unenroll:p=>db.auth.mfa.unenroll(p)
 }
 // This only gates self-management UI; instructor access is always checked on the server and database.
 async function verified(){const [{data:{user},error:userError},{data,error}]=await Promise.all([db.auth.getUser(),db.auth.getClaims()]);return !userError&&!!user&&verifiedInstructorSession(user.id,data?.claims,error)}
 return {provider,verified,refresh:()=>db.auth.refreshSession()}
}
