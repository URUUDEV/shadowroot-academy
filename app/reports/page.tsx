export const dynamic='force-dynamic'
import {requireLearner} from '@/lib/access'
import {Shell} from '@/components/shell'
import {weeks} from '@/lib/curriculum'
import {weekWindow} from '@/lib/portfolio-report'
import Link from 'next/link'
export default async function Reports(){
 const {enrollment}=await requireLearner()
 return <Shell title="Weekly reports" programme={enrollment.programme}><div className="lessonhead"><h1>Weekly performance reports</h1><p>Download a private PDF for each programme week. It captures the latest saved work for that week and recorded activity in its scheduled dates, not a historical grade snapshot.</p><div className="actions"><a href="/documents/progress" className="outline">Full course progress PDF</a><Link href="/skills" className="outline">My skills</Link></div></div><div className="resource-grid">{weeks.map(w=>{const window=weekWindow(w.week);return <article className="card" key={w.week}><span className="section-label">Week {w.week} · {window.start} to {window.end} CAT</span><h2>{w.title}</h2><p>{w.deliverable}</p><a className="primary" href={'/documents/weekly?week='+w.week}>Download report ↓</a></article>})}</div><div className="callout"><b>Private learning record</b><p>Attendance is counted only from instructor-recorded classes during the selected week. Unrecorded attendance is not an absence. Reports are not certificates and future-week reports may show no evidence.</p></div></Shell>
}
