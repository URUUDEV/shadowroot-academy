import {NextRequest,NextResponse} from 'next/server'
import {supabase,configured} from '@/lib/supabase/server'
export async function GET(request:NextRequest){
  const next=new URL('/login?message=failed',request.url)
  if(!configured()) return NextResponse.redirect(next)
  const code=request.nextUrl.searchParams.get('code')
  const token=request.nextUrl.searchParams.get('token_hash')
  const db=await supabase()
  if(code){const {error}=await db.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL('/workspace',request.url))}
  else if(token&&request.nextUrl.searchParams.get('type')==='email'){const {error}=await db.auth.verifyOtp({token_hash:token,type:'email'});if(!error)return NextResponse.redirect(new URL('/workspace',request.url))}
  return NextResponse.redirect(next)
}
