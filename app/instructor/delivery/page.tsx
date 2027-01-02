export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell} from '@/components/shell'
import {DeliveryConsole} from '@/components/delivery-console'
import Link from 'next/link'
export default async function Delivery(){await requireInstructor('/instructor/delivery');return <Shell title="Live teaching console" instructor><div className="lessonhead"><div className="eyebrow">Week 01 · ROOT delivery</div><h1>Teach the first lesson</h1><p>Keep the agenda, teaching prompts and timing in one place while learners build. Open Google Meet separately before starting the timer.</p><div className="actions"><Link className="primary" href="/instructor/classroom">Open live classroom</Link><Link className="outline" href="/instructor/classes">Meeting management</Link><Link className="outline" href="/instructor/materials">Full teaching materials</Link></div></div><DeliveryConsole/></Shell>}
