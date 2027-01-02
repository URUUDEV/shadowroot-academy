'use server'
import {requireInstructor,requireLearner} from '@/lib/access'
import {redirect} from 'next/navigation'
import {z} from 'zod'
const id=z.string().uuid()
const staffPath=(c:string)=>'/instructor/classroom?class='+encodeURIComponent(c)
export async function openRound(form:FormData){
 const {db}=await requireInstructor('/instructor/classroom')
 const p=z.object({class_id:id,stage:z.coerce.number().int().min(1).max(6)}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/instructor/classroom?message=invalid')
 const {error}=await db.rpc('open_classroom_round',{p_class:p.data.class_id,p_stage:p.data.stage})
 redirect(staffPath(p.data.class_id)+'&message='+(error?'failed':'opened'))
}
export async function closeRound(form:FormData){
 const {db}=await requireInstructor('/instructor/classroom')
 const p=z.object({class_id:id,round_id:id}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/instructor/classroom?message=invalid')
 const {error}=await db.rpc('close_classroom_round',{p_class:p.data.class_id,p_round:p.data.round_id})
 redirect(staffPath(p.data.class_id)+'&message='+(error?'failed':'closed'))
}
export async function answerRound(form:FormData){
 const {db}=await requireLearner()
 const p=z.object({class_id:id,round_id:id,choice:z.coerce.number().int().min(1).max(3),confidence:z.enum(['ready','need_help'])}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/live?message=invalid')
 const {error}=await db.rpc('answer_classroom_round',{p_class:p.data.class_id,p_round:p.data.round_id,p_choice:p.data.choice,p_confidence:p.data.confidence})
 redirect('/live/'+p.data.class_id+'?message='+(error?'failed':'saved'))
}
