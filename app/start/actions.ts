'use server'
import {requireLearner,requireInstructor} from '@/lib/access'
import {redirect} from 'next/navigation'
import {z} from 'zod'
export async function setChecklist(form:FormData){
 const {db}=await requireLearner()
 const p=z.object({item:z.enum(['profile','rules','device','meeting','practice']),completed:z.enum(['true','false'])}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/start?message=invalid')
 const {error}=await db.rpc('set_checklist',{p_item:p.data.item,p_completed:p.data.completed==='true'})
 redirect('/start?message='+(error?'failed':'saved'))
}
export async function savePractice(form:FormData){
 const {db}=await requireLearner()
 const p=z.string().trim().min(20).max(5000).safeParse(form.get('evidence'))
 if(!p.success)redirect('/challenges?message=invalid')
 const {error}=await db.rpc('save_daily_practice',{p_evidence:p.data})
 redirect('/challenges?message='+(error?'failed':'saved'))
}
export async function recordAttendance(form:FormData){
 const {db}=await requireInstructor('/instructor/attendance')
 const p=z.object({class_id:z.string().uuid(),user_id:z.string().uuid(),status:z.enum(['present','late','excused','absent'])}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/instructor/attendance?message=invalid')
 const {error}=await db.rpc('record_attendance',{p_class:p.data.class_id,p_user:p.data.user_id,p_status:p.data.status})
 redirect('/instructor/attendance?class='+p.data.class_id+'&message='+(error?'failed':'saved'))
}
