'use server'
import {requireInstructor} from '@/lib/access'
import {redirect} from 'next/navigation'
import {z} from 'zod'
export async function savePlan(form:FormData){
 const {db}=await requireInstructor('/instructor/plans')
 const p=z.object({user_id:z.string().uuid(),goal:z.string().trim().min(3).max(1000),focus:z.string().trim().min(3).max(1000),assignment:z.string().trim().min(3).max(2000),success_criteria:z.string().trim().min(3).max(1000)}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/instructor/plans?message=invalid')
 const {error}=await db.from('private_learning_plans').upsert({...p.data,updated_at:new Date().toISOString()},{onConflict:'user_id'})
 redirect('/instructor/plans?message='+(error?'failed':'saved'))
}
