export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {PrivatePlanForm} from '@/components/private-plan-form'
import Link from 'next/link'
export default async function Plans({searchParams}:{searchParams:Promise<{message?:string}>}){
 const {db}=await requireInstructor('/instructor/plans'),{message}=await searchParams
 const [{data:learners,error:a},{data:plans,error:b}]=await Promise.all([db.from('enrollments').select('user_id,learner_code').eq('active',true).eq('programme','private').order('learner_code'),db.from('private_learning_plans').select('*')])
 return <Shell title="Private learning plans" instructor><div className="lessonhead"><div className="eyebrow">Private mentorship · Instructor only</div><h1>Individual learning plans</h1><p>Set a tailored goal, next lesson and project for each approved private learner. Only you and the assigned learner can read this plan. Do not include personal or payment details.</p><div className="actions"><Link className="primary" href="/instructor?view=admissions&programme=private">Private admissions</Link><Link className="outline" href="/instructor/classes">Schedule a private session</Link></div></div>{message&&<Notice error={message!=='saved'} text={message==='saved'?'Private plan saved. The learner can now see it.':'Unable to save the plan. Check enrollment and required fields.'}/>}
 {a||b?<Notice error text="Plans are unavailable. Refresh or contact support."/>:learners?.map(l=>{const plan=plans?.find(p=>p.user_id===l.user_id);return <article id={'learner-'+l.user_id} className="card formsection" key={l.user_id}><div className="sectionhead"><h2>{l.learner_code}</h2><span className="badge">{plan?'Plan assigned':'No plan yet'}</span></div><div className="actions"><Link className="outline" href={'/instructor/classes?learner='+l.user_id}>Schedule individual session</Link></div><PrivatePlanForm userId={l.user_id} initial={plan?{goal:plan.goal,focus:plan.focus,assignment:plan.assignment,success_criteria:plan.success_criteria}:null}/></article>})}
 {!a&&!b&&!learners?.length&&<div className="card"><h2>No approved private learners yet</h2><p>Ask learners to register and submit their application. Verify payment manually; then their plan becomes available here.</p></div>}</Shell>
}
