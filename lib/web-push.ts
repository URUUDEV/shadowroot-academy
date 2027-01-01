import 'server-only'
import webpush from 'web-push'
import {validPushEndpoint} from './push-validation'
import type {SupabaseClient} from '@supabase/supabase-js'
type Device={endpoint:string;p256dh:string;auth_key:string}
export function pushPublicKey(){return process.env.VAPID_PUBLIC_KEY&&process.env.VAPID_PRIVATE_KEY&&process.env.PUSH_DISPATCH_SECRET?process.env.VAPID_PUBLIC_KEY:null}
export async function deliverPush(device:Device){
 if(!validPushEndpoint(device.endpoint)||!pushPublicKey())return false
 try{
  await webpush.sendNotification({endpoint:device.endpoint,keys:{p256dh:device.p256dh,auth:device.auth_key}},JSON.stringify({title:'Shadowroot Academy',body:'New activity in TaskHub. Open your account to view it.'}),{TTL:300,urgency:'normal',timeout:4000,vapidDetails:{subject:'https://shadowroot.b34stweb.com',publicKey:process.env.VAPID_PUBLIC_KEY!,privateKey:process.env.VAPID_PRIVATE_KEY!}})
  return true
 }catch{return false}
}
export async function dispatchPush(db:SupabaseClient,event:string,kind:'announcement'|'chat'){
 if(!pushPublicKey())return
 try{const {data,error}=await db.rpc('claim_push_recipients',{p_event:event,p_kind:kind,p_secret:process.env.PUSH_DISPATCH_SECRET});if(error||!data)return
 await Promise.allSettled((data as Device[]).map(deliverPush))
 }catch{/* In-app data is authoritative; push delivery is best-effort. */}
}
