'use server'
import {requireUser,requireInstructor} from '@/lib/access'
import {z} from 'zod'
import {validPushEndpoint} from '@/lib/push-validation'
import {deliverPush,dispatchPush,pushPublicKey} from '@/lib/web-push'
import {redirect} from 'next/navigation'
export async function enablePush(input:unknown){
 const {db}=await requireUser()
 const s=z.object({endpoint:z.string().refine(validPushEndpoint),keys:z.object({p256dh:z.string().regex(/^[A-Za-z0-9_-]{87}$/),auth:z.string().regex(/^[A-Za-z0-9_-]{22}$/)})}).safeParse(input)
 if(!s.success||!pushPublicKey())return {ok:false,message:'This browser subscription is not supported or push is unavailable.'}
 const {endpoint,keys}=s.data
 const {error}=await db.rpc('save_push_device',{p_endpoint:endpoint,p_p256dh:keys.p256dh,p_auth:keys.auth})
 if(error)return {ok:false,message:'Could not register this device. If it is shared, unsubscribe first or use another browser.'}
 const accepted=await deliverPush({endpoint,p256dh:keys.p256dh,auth_key:keys.auth})
 return {ok:true,message:accepted?'Notifications enabled. A test alert was accepted by the push service.':'Device saved. The test alert could not be confirmed; check browser settings.'}
}
export async function disablePush(endpoint:string){
 const {db}=await requireUser()
 if(!validPushEndpoint(endpoint))return {ok:false}
 const {error}=await db.rpc('remove_push_device',{p_endpoint:endpoint});return {ok:!error}
}
export async function publishAnnouncement(form:FormData){
 const {db}=await requireInstructor('/instructor/notifications')
 const p=z.object({audience:z.enum(['all','free','private']),title:z.string().trim().min(3).max(100),body:z.string().trim().min(3).max(1500)}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/instructor/notifications?message=invalid')
 const {data,error}=await db.rpc('publish_academy_announcement',{p_audience:p.data.audience,p_title:p.data.title,p_body:p.data.body})
 if(error||typeof data!=='string')redirect('/instructor/notifications?message=failed')
 await dispatchPush(db,data,'announcement')
 redirect('/instructor/notifications?message=published')
}
