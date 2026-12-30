'use server'
import {requireInstructor} from '@/lib/access'
import {redirect} from 'next/navigation'
import {z} from 'zod'
export async function saveReview(form:FormData){
 const {db}=await requireInstructor('/instructor/reviews')
 const p=z.object({user_id:z.string().uuid(),functionality:z.coerce.number().int().min(0).max(35),understanding:z.coerce.number().int().min(0).max(25),security:z.coerce.number().int().min(0).max(20),independence:z.coerce.number().int().min(0).max(15),documentation:z.coerce.number().int().min(0).max(5),feedback:z.string().trim().min(10).max(2000)}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/instructor/reviews?message=invalid')
 const {error}=await db.from('week_one_reviews').upsert({...p.data,safety_ok:form.get('safety_ok')==='yes',updated_at:new Date().toISOString()},{onConflict:'user_id'})
 redirect('/instructor/reviews?message='+(error?'failed':'saved'))
}
