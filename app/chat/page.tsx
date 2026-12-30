export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {CHAT_LIMIT,CHAT_SELECT,chatEligible,type ChatMessage} from '@/lib/chat'
import {ChatThread} from '@/components/chat-thread'
export default async function LearnerChat(){
 const {db,user,enrollment}=await requireLearner()
 const {data:application,error}=await db.from('applications').select('age_band,guardian_verified,status').eq('user_id',user.id).maybeSingle()
 const eligible=application?.status==='approved'&&chatEligible(enrollment.programme,application.age_band,application.guardian_verified)
 if(error||!eligible)return <Shell title="Academy chat" programme={enrollment.programme}><div className="lessonhead"><h1>Academy chat</h1></div><Notice text={error?'Chat access could not be checked. Try again later.':'For safety, individual messaging is currently available to approved adult private learners only. Please arrange a guardian-supervised communication channel with your instructor if applicable.'}/></Shell>
 const learner=enrollment.programme==='private'?user.id:null
 const q=db.from('chat_messages').select(CHAT_SELECT).is('hidden_at',null)
 const {data,error:chatError}=await (learner?q.eq('learner_user_id',learner):q.is('learner_user_id',null)).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(CHAT_LIMIT)
 return <Shell title="Academy chat" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">Cohort 01 · Learning support</div><h1>{learner?'Private conversations':'Academy chat'}</h1><p>{learner?'Discuss your individual learning plan and ask your instructor questions.':'Discuss lessons, share learning questions, and help each other respectfully. Your learner ID identifies your messages.'} This is not monitored continuously.</p></div><ChatThread key={learner||'group'} messages={((data||[]) as ChatMessage[]).reverse()} learner={learner} ownLabel={enrollment.learner_code} failed={!!chatError}/></Shell>
}
