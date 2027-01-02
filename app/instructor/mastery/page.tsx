export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {missions} from '@/lib/curriculum'
import Link from 'next/link'
export default async function Mastery(){
 const {db}=await requireInstructor("/instructor/mastery")
 const [{data:learners,error:lError},{data:progress,error:pError}]=await Promise.all([db.from('enrollments').select('user_id,learner_code,programme').eq('active',true).order('programme'),db.from('learning_progress').select('*').order('step')])
 return <Shell title="Mastery review" instructor><div className="lessonhead"><h1>Learning progress</h1><p>Review automated results and learner evidence. Scores are formative, not certificates of competence.</p><div className="actions"><Link href="/instructor/reviews" className="primary">Record Week 1 assessment</Link><Link href="/instructor/skills" className="outline">Skills overview</Link></div></div>{lError||pError?<Notice error text="Mastery database setup is required."/>:learners?.map(l=>{const rows=(progress||[]).filter(r=>r.user_id===l.user_id);return <article id={'learner-'+l.user_id} className="card class-card" key={l.user_id}><div className="sectionhead"><h2>{l.learner_code}</h2><span className="badge">{l.programme} · {rows.filter(r=>r.completed).length}/6</span></div>{rows.length===0?<p>No attempts yet.</p>:rows.map(r=><details key={r.step}><summary>{missions[r.step-1].title} · {r.score}% · {r.completed?'Passed':'Needs work'} · {r.attempts} attempts</summary><p>{r.reflection}</p>{r.code&&<pre className="guide-code">{r.code}</pre>}</details>)}</article>})}</Shell>
}
