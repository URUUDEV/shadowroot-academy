'use server'
import {requireInstructor,requireLearner} from '@/lib/access'
import {redirect} from 'next/navigation'
import {z} from 'zod'
import {validWeek} from '@/lib/course-publishing'
const studio='/instructor/lessons'
const go=(week:number|null,message:string)=>redirect(studio+'?week='+(week??2)+'&message='+message)
const draft=z.object({title:z.string().trim().min(3).max(120),lesson:z.string().trim().min(40).max(16000),task:z.string().trim().min(30).max(8000),security:z.string().trim().min(15).max(4000),question:z.string().trim().min(10).max(500),choice1:z.string().trim().min(1).max(300),choice2:z.string().trim().min(1).max(300),choice3:z.string().trim().min(1).max(300),answer:z.coerce.number().int().min(1).max(3)})
export async function saveLesson(form:FormData){
 const {db}=await requireInstructor(studio),week=validWeek(form.get('week'))
 const p=draft.safeParse(Object.fromEntries(form));if(!p.success||week===null)return go(week,'invalid')
 const {choice1,choice2,choice3,...rest}=p.data
 const {error}=await db.rpc('save_course_lesson',{p_week:week,p_content:{...rest,choices:[choice1,choice2,choice3]}})
 go(week,error?'failed':'saved')
}
export async function publishLesson(form:FormData){
 const {db}=await requireInstructor(studio),week=validWeek(form.get('week'))
 if(week===null||form.get('confirm')!=='yes')return go(week,'invalid')
 const {error}=await db.rpc('publish_course_lesson',{p_week:week})
 go(week,error?'failed':'published')
}
export async function reviewLesson(form:FormData){
 const {db}=await requireInstructor(studio)
 const p=z.object({user:z.string().uuid(),week:z.coerce.number().int().min(2).max(8),attempt:z.coerce.number().int().positive(),feedback:z.string().trim().min(3).max(2000)}).safeParse(Object.fromEntries(form))
 if(!p.success)return go(null,'invalid')
 const {user,week,attempt,feedback}=p.data
 const {error}=await db.rpc('review_course_attempt',{p_user:user,p_week:week,p_attempt:attempt,p_feedback:feedback})
 redirect(studio+'?week='+week+'&view=feedback&message='+(error?'failed':'feedback-saved'))
}
export async function submitCourse(form:FormData){
 const {db}=await requireLearner(),week=validWeek(form.get('week'))
 if(week===null)redirect('/learn')
 const p=z.object({answer:z.coerce.number().int().min(1).max(3),reflection:z.string().trim().min(30).max(1500),evidence:z.string().trim().min(40).max(25000)}).safeParse(Object.fromEntries(form))
 if(!p.success)redirect('/learn/week/'+week+'?message=invalid')
 const {answer,reflection,evidence}=p.data
 const {error}=await db.rpc('submit_course_attempt',{p_week:week,p_answer:answer,p_reflection:reflection,p_evidence:evidence})
 redirect('/learn/week/'+week+'?message='+(error?'failed':'marked'))
}
