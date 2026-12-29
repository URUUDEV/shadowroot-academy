import {NextRequest,NextResponse} from 'next/server'
import {createServerClient} from '@supabase/ssr'
import {authCode,validConfirmationType} from '@/lib/auth-flow'
import {onboardingDestination} from '@/lib/onboarding'
export const dynamic='force-dynamic'
export async function GET(request:NextRequest){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 const flow=request.nextUrl.searchParams.get('flow')
 const failure=new URL(flow==='staff'?'/staff/register?message=confirmation-failed':'/login?mode=verify&message=confirmation-failed',request.url)
 const response=NextResponse.redirect(new URL(onboardingDestination(flow),request.url),303)
 response.headers.set('Cache-Control','private, no-store, max-age=0')
 const fail=()=>{response.headers.set('Location',failure.href);return response}
 if(!url||!key){response.headers.set('Location',new URL('/login?message=setup',request.url).href);return response}
 const code=request.nextUrl.searchParams.get('code'),token=request.nextUrl.searchParams.get('token_hash'),type=request.nextUrl.searchParams.get('type')
 if(!code&&!(token&&validConfirmationType(type)))return fail()
 const db=createServerClient(url,key,{cookies:{getAll:()=>request.cookies.getAll(),setAll(values,headers){
  values.forEach(({name,value,options})=>response.cookies.set(name,value,options))
  Object.entries(headers).forEach(([name,value])=>response.headers.set(name,value))
 }}})
 const result=code?await db.auth.exchangeCodeForSession(code):await db.auth.verifyOtp({token_hash:token!,type:type as 'email'|'signup'})
 if(result.error||!result.data.session){
  console.warn('academy.confirmation.rejected',{code:result.error?authCode(result.error):'no_session',status:result.error?.status??null})
  return fail()
 }
 return response
}
