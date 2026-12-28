export const dynamic = "force-dynamic";
import {requireLearner} from '@/lib/access'
import {Shell} from '@/components/shell'
export default async function Lab(){const {enrollment}=await requireLearner();return <Shell title="Week 1 practice" programme={enrollment.programme}><h1>Week 1 missions</h1><p>Practice using only fictional data. The embedded demo keeps practice progress in memory only; export before leaving. It is not your official submission. Return to your workspace to submit evidence.</p><iframe title="TaskHub Week 1 practice environment" className="lab-frame" sandbox="allow-scripts allow-downloads allow-modals" src="/demo/index.html#lesson"/></Shell>}
