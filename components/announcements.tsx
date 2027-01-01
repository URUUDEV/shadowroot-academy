type Announcement={id:string;audience:string;title:string;body:string;created_at:string}
export function Announcements({rows,staff=false}:{rows:Announcement[];staff?:boolean}){
 return <section className="card formsection"><div className="sectionhead"><h2>Announcements</h2><span className="badge">{rows.length} recent</span></div>{!rows.length?<p>No announcements yet. Check back for class reminders and updates.</p>:rows.map(a=><article className="announcement-item" key={a.id}><div className="sectionhead"><h3>{a.title}</h3>{staff&&<span className="badge">{a.audience}</span>}</div><small>{new Date(a.created_at).toLocaleString('en-GB',{timeZone:'Africa/Lusaka'})} CAT</small><p className="lesson-text">{a.body}</p></article>)}</section>
}
