import {createClient} from '@supabase/supabase-js'
import {timingSafeEqual} from 'node:crypto'
import {deliverPush,pushPublicKey} from '@/lib/web-push'
export const dynamic='force-dynamic'
export const runtime='nodejs'
export const maxDuration=30
export async function GET(req:Request){
 const expected=process.env.CRON_SECRET,provided=req.headers.get('authorization')||''
 if(!expected)return Response.json({error:'Not configured'},{status:503})
 const a=Buffer.from(provided),b=Buffer.from('Bearer '+expected)
 if(a.length!==b.length||!timingSafeEqual(a,b))return Response.json({error:'Unauthorized'},{status:401})
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,secret=process.env.ACADEMY_REMINDER_SECRET
 if(!url||!key||!secret||!pushPublicKey())return Response.json({error:'Not configured'},{status:503})
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
 const {data,error}=await db.rpc('claim_due_class_reminders',{p_secret:secret})
 if(error)return Response.json({error:'Reminder claim failed'},{status:500})
 const devices=(data||[]) as {endpoint:string;p256dh:string;auth_key:string}[]
 const results=await Promise.allSettled(devices.map(d=>deliverPush(d,'class')))
 return Response.json({attempted:devices.length,accepted:results.filter(r=>r.status==='fulfilled'&&r.value).length})
}
