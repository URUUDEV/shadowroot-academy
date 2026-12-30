'use server'
import {redirect} from 'next/navigation'
import {z} from 'zod'
import {requireInstructor} from '@/lib/access'
const path='/instructor/certificates'
export async function reviewCertificate(form:FormData){
 const {db}=await requireInstructor(path)
 const p=z.object({user:z.string().uuid(),name:z.string().trim().min(2).max(80),confirm:z.literal('yes')}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect(path+'?message=invalid')
 const {error}=await db.rpc('review_certificate',{p_user:p.data.user,p_name:p.data.name,p_confirm:true})
 redirect(path+'?message='+(error?'failed':'reviewed'))
}
export async function releaseCertificate(form:FormData){
 const {db}=await requireInstructor(path)
 const p=z.object({user:z.string().uuid(),confirm:z.literal('yes')}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect(path+'?message=invalid')
 const {error}=await db.rpc('release_certificate',{p_user:p.data.user,p_confirm:true})
 redirect(path+'?message='+(error?'failed':'released'))
}
