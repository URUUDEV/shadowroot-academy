'use server'
import {requireInstructor,requireUser} from '@/lib/access'
import {z} from 'zod'
import {CHAT_MAX} from '@/lib/chat'
import {dispatchPush} from '@/lib/web-push'
export type ChatResult={ok:boolean;message:string}
export async function sendChat(input:{learner:string|null;body:string}):Promise<ChatResult>{
 const {db}=await requireUser()
 const p=z.object({learner:z.string().uuid().nullable(),body:z.string().trim().min(1).max(CHAT_MAX)}).safeParse(input)
 if(!p.success)return {ok:false,message:'Enter a message of 1–1500 characters.'}
 const {data,error}=await db.rpc('send_chat_message',{p_learner:p.data.learner,p_body:p.data.body})
 if(error)return {ok:false,message:error.message.includes('Message rate limit')?'Please wait a minute before sending more messages.':'Message not sent. Check your access and retry.'}
 if(typeof data==='string')await dispatchPush(db,data,'chat')
 return {ok:true,message:'Message sent.'}
}
export async function reportChat(input:{id:string;reason:string}):Promise<ChatResult>{
 const {db}=await requireUser()
 const p=z.object({id:z.string().uuid(),reason:z.enum(['harassment','personal_info','unsafe','other'])}).safeParse(input)
 if(!p.success)return {ok:false,message:'Choose a valid reporting reason.'}
 const {error}=await db.rpc('report_chat_message',{p_message:p.data.id,p_reason:p.data.reason})
 return error?{ok:false,message:'Report could not be submitted.'}:{ok:true,message:'Reported for instructor review. If urgent, contact a trusted adult or appropriate local help.'}
}
export async function moderateChat(input:{id:string;hide:boolean}):Promise<ChatResult>{
 const {db}=await requireInstructor('/instructor/chat')
 const p=z.object({id:z.string().uuid(),hide:z.boolean()}).safeParse(input)
 if(!p.success)return {ok:false,message:'Invalid moderation action.'}
 const {error}=await db.rpc('moderate_chat_message',{p_message:p.data.id,p_hide:p.data.hide})
 return error?{ok:false,message:'Moderation action failed.'}:{ok:true,message:p.data.hide?'Message hidden and reports resolved.':'Reports resolved; message retained.'}
}
