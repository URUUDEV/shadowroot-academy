export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {catDate,dailyChallenge} from '@/lib/learner-operations'
import {savePractice} from '@/app/start/actions'
import Link from 'next/link'
export default async function Challenges({searchParams}:{searchParams:Promise<{message?:string}>}){
 const {db,user,enrollment}=await requireLearner(),{message}=await searchParams,date=catDate(),challenge=dailyChallenge(date)
 const {data,error}=await db.from('daily_practice').select('practice_date,evidence').eq('user_id',user.id).order('practice_date',{ascending:false}).limit(14)
 const today=data?.find(p=>p.practice_date===date)
 return <Shell title="Daily practice" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">{date} · CAT</div><h1>Daily coding challenge</h1><p>Spend 10–15 minutes practicing independently. This is optional formative practice, not an official grade.</p></div>{message&&<Notice error={message!=='saved'} text={message==='saved'?'Practice entry saved.':'Unable to save; provide 20–5000 characters.'}/>}<section className="card"><h2>{challenge.title}</h2><p>{challenge.task}</p><div className="callout"><b>Test your work</b><p>{challenge.check}</p></div><Link className="outline" href="/demo/index.html" target="_blank">Open safe practice demo ↗</Link><p>Use your own fictional code. You can use a local editor, then record a short code snippet and what you observed.</p>{error?<Notice error text="Unable to load practice record."/>:<form action={savePractice}><label>Code snippet and test/reflection<textarea rows={8} name="evidence" required minLength={20} maxLength={5000} defaultValue={today?.evidence||''}/></label><button className="primary">{today?'Update today’s entry':'Record practice'}</button></form>}</section><section className="card formsection"><h2>Recent practice</h2>{(data||[]).map(d=><details key={d.practice_date}><summary>{d.practice_date} · Recorded</summary><pre className="guide-code">{d.evidence}</pre></details>)}{!data?.length&&<p>No practice recorded yet.</p>}</section></Shell>
}
