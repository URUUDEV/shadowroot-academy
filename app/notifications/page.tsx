export const dynamic='force-dynamic'
import {requireUser,requireLearner} from '@/lib/access'
import {redirect} from 'next/navigation'
import {Shell,Notice} from '@/components/shell'
import {PushSettings} from '@/components/push-settings'
import {Announcements} from '@/components/announcements'
import {pushPublicKey} from '@/lib/web-push'
import Link from 'next/link'
export default async function Notifications(){
 const {db,user}=await requireUser()
 const {data:staff}=await db.from('instructors').select('user_id').eq('user_id',user.id).maybeSingle()
 if(staff)redirect('/instructor/notifications')
 const {enrollment}=await requireLearner()
 const {data,error}=await db.from('academy_announcements').select('id,audience,title,body,created_at').order('created_at',{ascending:false}).limit(30)
 return <Shell title="Notifications" programme={enrollment.programme}><div className="lessonhead"><h1>Notifications</h1><p>Find course updates and class reminders in one place.</p><div className="actions"><Link className="primary" href="/live">Live classes</Link><Link className="outline" href="/chat">Academy chat</Link></div></div><PushSettings publicKey={pushPublicKey()}/>{error?<Notice error text="Announcements are temporarily unavailable."/>:<Announcements rows={data||[]}/>}</Shell>
}
