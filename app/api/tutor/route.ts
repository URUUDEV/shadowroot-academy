import {NextRequest,NextResponse} from 'next/server'
import {configured,supabase} from '@/lib/supabase/server'
import {parseTutorRequest,tutorConfigured} from '@/lib/tutor'
import {requestTutorExplanation} from '@/lib/tutor-provider'
export const runtime='nodejs'
export const maxDuration=20
const reply=(data:object,status:number)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
export async function POST(req:NextRequest){
 if(!configured())return reply({error:'Unavailable'},503)
 const db=await supabase(),{data:{user},error}=await db.auth.getUser()
 if(error||!user)return reply({error:'Sign in required'},401)
 if(req.headers.get('origin')!==req.nextUrl.origin||!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Invalid request'},403)
 if(!tutorConfigured(process.env))return reply({error:'AI disabled'},503)
 let question
 try{const raw=await req.text();if(raw.length>180)return reply({error:'Invalid question'},400);question=parseTutorRequest(JSON.parse(raw))}catch{return reply({error:'Invalid question'},400)}
 if(!question)return reply({error:'Invalid question'},400)
 // Reserve atomically in the DB using the user's session and a separate server-only secret.
 // DB verifies active adult enrollment, unlocked mission and both daily quotas. Fail closed.
 const reservation=await db.rpc('reserve_tutor_hint',{p_step:question.step,p_secret:process.env.ACADEMY_TUTOR_QUOTA_SECRET!})
 if(reservation.error)return reply({error:'AI unavailable for this account'},403)
 if(reservation.data!==true)return reply({error:'Daily allowance reached'},429)
 const hint=await requestTutorExplanation(question.step,question.topic,process.env.AI_GATEWAY_API_KEY!)
 if(!hint)return reply({error:'AI unavailable'},503)
 return reply({hint},200)
}
