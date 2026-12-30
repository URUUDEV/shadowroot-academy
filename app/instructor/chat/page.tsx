export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {ChatThread,ChatReports} from '@/components/chat-thread'
import {CHAT_SELECT,CHAT_LIMIT,type ChatMessage,type ChatReport} from '@/lib/chat'
import Link from 'next/link'
import {z} from 'zod'
export default async function InstructorChat({searchParams}:{searchParams:Promise<{learner?:string}>}){
 const {db}=await requireInstructor('/instructor/chat'),{learner:requested}=await searchParams
 const [{data:enrollments,error:e},{data:applications,error:a},{data:reports,error:r}]=await Promise.all([db.from('enrollments').select('user_id,learner_code,application_id').eq('active',true).eq('programme','private').order('learner_code'),db.from('applications').select('id,age_band,status').eq('status','approved').eq('programme','private'),db.from('chat_reports').select('id,message_id,reason,created_at,resolved_at').is('resolved_at',null).order('created_at',{ascending:false}).limit(100)])
 const eligible=(enrollments||[]).filter(l=>applications?.some(a=>a.id===l.application_id&&a.age_band==='adult'))
 const learner=requested&&z.string().uuid().safeParse(requested).success&&eligible.some(l=>l.user_id===requested)?requested:null
 const invalid=!!requested&&!learner
 const base=db.from('chat_messages').select(CHAT_SELECT)
 const [{data,error:chatError},flagged]=await Promise.all([(learner?base.eq('learner_user_id',learner):base.is('learner_user_id',null)).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(CHAT_LIMIT),reports?.length?db.from('chat_messages').select(CHAT_SELECT).in('id',[...new Set(reports.map(x=>x.message_id))]):Promise.resolve({data:[],error:null})])
 return <Shell title="Academy chat" instructor><div className="lessonhead"><div className="eyebrow">Instructor · Moderation</div><h1>Messaging centre</h1><p>Respond to the free cohort or individual adult private learners. Review reports and hide unsuitable messages as necessary. Minors in private mentorship require a guardian-supervised channel outside this chat.</p></div>{(e||a||r||flagged.error)&&<Notice error text="Some chat records are unavailable. Refresh before proceeding."/>}{invalid&&<Notice error text="That private conversation is not available. Showing the free cohort instead."/>}<div className="chat-layout"><aside className="card chat-rooms"><h2>Conversations</h2><Link className={'chat-room '+(!learner?'selected':'')} href="/instructor/chat"><strong>Free cohort</strong><small>Group discussion</small></Link>{eligible.map(l=><Link className={'chat-room '+(learner===l.user_id?'selected':'')} href={'/instructor/chat?learner='+l.user_id} key={l.user_id}><strong>{l.learner_code}</strong><small>Private mentorship</small></Link>)}{!eligible.length&&<p className="muted">No eligible adult private learners yet.</p>}</aside><ChatThread key={learner||'group'} messages={((data||[]) as ChatMessage[]).reverse()} learner={learner} ownLabel="Instructor" staff failed={!!chatError}/></div><div className="formsection"><ChatReports reports={(reports||[]) as ChatReport[]} messages={(flagged.data||[]) as ChatMessage[]}/></div></Shell>
}
