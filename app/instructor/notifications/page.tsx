export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {PushSettings} from '@/components/push-settings'
import {Announcements} from '@/components/announcements'
import {publishAnnouncement} from '@/app/notifications/actions'
import {pushPublicKey} from '@/lib/web-push'
import Link from 'next/link'
export default async function InstructorNotifications({searchParams}:{searchParams:Promise<{message?:string}>}){
 const {db}=await requireInstructor('/instructor/notifications'),{message}=await searchParams
 const {data,error}=await db.from('academy_announcements').select('id,audience,title,body,created_at').order('created_at',{ascending:false}).limit(30)
 return <Shell title="Announcements" instructor><div className="lessonhead"><h1>Announcements and notifications</h1><p>Publish an important update to approved learners. Subscribed devices receive a generic browser alert. Announcements remain in TaskHub even if a notification fails.</p><div className="actions"><Link className="outline" href="/instructor/materials#orientation">Today's orientation script</Link><Link className="outline" href="/instructor/chat">Academy chat</Link></div></div>{message&&<Notice error={message!=='published'} text={message==='published'?'Announcement published. Push delivery is best-effort for subscribed devices.':'Unable to publish. Check the fields and retry.'}/>}<form className="card" action={publishAnnouncement}><h2>Publish an announcement</h2><label>Audience<select name="audience" required><option value="all">All approved learners</option><option value="free">Free cohort only</option><option value="private">Private programme only (all private learners)</option></select></label><label>Title<input className="input" name="title" minLength={3} maxLength={100} required placeholder="Orientation reminder"/></label><label>Message<textarea name="body" minLength={3} maxLength={1500} required placeholder="Open TaskHub → Live classes to find the meeting."/></label><p className="minorwarning">Do not include individual grades, payment details or personal records in announcements.</p><button className="primary">Publish announcement</button></form><div className="formsection"><PushSettings publicKey={pushPublicKey()}/></div>{error?<Notice error text="Unable to load announcements."/>:<Announcements rows={data||[]} staff/>}</Shell>
}
