export const dynamic='force-dynamic'
import Link from 'next/link'
import {requireLearner} from '@/lib/access'
import {Shell} from '@/components/shell'
import {missions} from '@/lib/curriculum'
export default async function Lab({searchParams}:{searchParams:Promise<{mission?:string}>}){const {enrollment}=await requireLearner();const {mission}=await searchParams;const active=missions.find(m=>m.id===mission);return <Shell title="Practice lab" programme={enrollment.programme}><div className="lessonhead"><div className="eyebrow">Week 01 · Authorized training environment</div><h1>{active?active.title:'TaskHub practice lab'}</h1><p>Practice in the sandbox below using fictional data. Export progress or HTML before leaving; this practice session is not your official submission.</p><div className="actions"><Link className="outline" href="/learn">Lesson and missions</Link><Link className="primary" href="/workspace?view=evidence">Submit evidence ↗</Link></div></div><iframe title="TaskHub Week 1 practice environment" className="lab-frame" sandbox="allow-scripts allow-downloads allow-modals" src={'/demo/index.html?embedded=1#'+(active?.id||'lesson')}/></Shell>}
