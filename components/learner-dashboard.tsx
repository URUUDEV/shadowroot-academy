import Link from 'next/link'
import {Icon} from './icon'
import {DashboardMetric,DashboardLink} from './dashboard-ui'
import {ProgressMissions} from './progress-missions'
import type {WorkspaceIdentity} from '../lib/workspace-identity'
import type {Progress} from '../lib/mastery'
import {classDateParts,sessionInProgress} from '../lib/dashboard-display'
type Action={title:string;detail:string;href:string}
type Session={id:string;title:string;starts_at:string;duration:number;shared_orientation:boolean}
type Review={score:number;mastered:boolean;feedback:string}
export type LearnerDashboardProps={
 identity:WorkspaceIdentity|null;programme:string;learnerCode:string;rows:Progress[];missions:number|null;readiness:number|null;action:Action|null;
 session:Session|undefined;sessionError:boolean;review:Review|null;reviewError:boolean;nextWeek:{week:number;title:string}|null;courseFeedback:number[]
}
export function LearnerDashboard({identity,programme,learnerCode,rows,missions,readiness,action,session,sessionError,review,reviewError,nextWeek,courseFeedback}:LearnerDashboardProps){
 const privateTrack=programme==='private',classDate=session?classDateParts(session.starts_at):null,live=session&&sessionInProgress(session.starts_at,session.duration)
 return <div className="dashboard-home"><div className="dash-heading"><div><div className="eyebrow">{privateTrack?'Private mentorship':'Free cohort'} · Cohort 01</div><h1>Welcome back, <span className="accent">{identity?.firstName||'learner'}</span>.</h1><p>{privateTrack?'Your individual learning plan and practice, all in one place.':'Learn by building. Start with your next task and progress at your own pace.'}</p></div><Link className="dash-profile-ref" href="/apply"><Icon name="id" size={18}/><span><small>Learner ID</small><strong>{learnerCode}</strong></span><Icon name="chevron" size={15}/></Link></div>
 <div className="dashboard-focus-grid">
 <section className="dash-focus"><div className="dash-focus-meta"><Icon name="target" size={20}/><span>Your next step</span></div><h2>{action?.title||'Check your learning setup'}</h2><p>{action?.detail||'Your recommendation is temporarily unavailable. Review Getting Started or contact your instructor.'}</p><div className="actions"><Link className="primary" href={action?.href||'/start'}>{action?'Continue learning':'Getting started'}<Icon name="arrow" size={18}/></Link>{privateTrack&&action?.href!=='/mentorship'&&<Link className="outline" href="/mentorship">My plan</Link>}</div></section>
 <section className="dash-session"><div className="dash-session-label"><span><Icon name="video" size={20}/> {live?'Class in progress':'Next live class'}</span>{live&&<span className="live-indicator"><span className="dot"/> In progress</span>}</div>
 {sessionError?<><h2>Schedule unavailable</h2><p>Open Live Classes to check again.</p></>:session&&classDate?<div className="session-detail"><div className="date-tile"><small>{classDate.month}</small><strong>{classDate.day}</strong></div><div><h2>{session.title}</h2><p>{classDate.weekday} · {classDate.time}</p><small><Icon name="clock" size={15}/> {session.duration} minutes · {session.shared_orientation?'Shared orientation':privateTrack?'Individual session':'Group class'}</small></div></div>:<><h2>No upcoming class</h2><p>Your instructor will publish your next {privateTrack?'individual session':'group class'} here.</p></>}
 <div className="actions"><Link className="outline" href={session&&!session.shared_orientation?'/live/'+session.id:'/live'}><Icon name="video" size={17}/>{session&&!session.shared_orientation?'Open classroom':'View live classes'}</Link>{session&&!session.shared_orientation&&<Link className="linktext" href="/live">Schedule</Link>}</div></section>
 </div>
 <section aria-label="Learning progress" className="dash-metrics">
 <DashboardMetric label="Week 1 missions" icon="book" value={missions===null?'Unavailable':missions+' / 6'} detail={missions===null?'Refresh to check progress':'Required missions completed'} progress={{value:missions,total:6}} href="/learn"/>
 <DashboardMetric label="Class readiness" icon="checklist" value={readiness===null?'Unavailable':readiness+' / 5'} detail={readiness===null?'Refresh to check setup':readiness===5?'All checks self-confirmed':'Setup checks self-confirmed'} progress={{value:readiness,total:5}} href="/start"/>
 <DashboardMetric label="Instructor assessment" icon="award" value={reviewError?'Unavailable':review?review.score+' / 100':'Not reviewed'} detail={reviewError?'Refresh to check assessment':review?review.mastered?'Mastery demonstrated':'Further practice recommended':'Awaiting instructor review'} href={review&&!reviewError?'#week-one-feedback':'/reports'}/>
 </section>
 {nextWeek&&<section className="dash-unlocked"><span className="dashboard-icon"><Icon name="book"/></span><div><strong>Week {nextWeek.week} is available</strong><small>{nextWeek.title}</small></div><Link className="soft" href={'/learn/week/'+nextWeek.week}>Open lesson <Icon name="arrow" size={16}/></Link></section>}
 <div className="dashboard-body-grid"><section className="dash-missions"><div className="dash-section-head"><div><h2>{privateTrack?'Guided practice':'Week 1 learning missions'}</h2><p>Complete each required task before moving forward.</p></div><Link className="linktext" href="/learn">Learning path <Icon name="chevron" size={16}/></Link></div><ProgressMissions rows={rows} unavailable={missions===null} compact/></section>
 <aside className="dash-side">
 <section className="dash-panel"><div className="dash-section-head"><h2>Quick access</h2></div><div className="dash-link-list"><DashboardLink label="Coding workspace" icon="code" href="/lab" detail="Build and test your work"/><DashboardLink label="Daily challenge" icon="target" href="/challenges"/><DashboardLink label="ROOT tutor" icon="spark" href="/tutor"/><DashboardLink label="Resources & handouts" icon="library" href="/resources"/><DashboardLink label="Orientation catch-up" icon="download" href="/resources/orientation-catch-up.pdf" download/><DashboardLink label="My attendance" icon="calendar" href="/attendance"/></div></section>
 <section className="dash-panel"><div className="dash-section-head"><h2>Portfolio & evidence</h2></div><div className="dash-link-list"><DashboardLink label="My submissions" icon="clipboard" href="/workspace?view=evidence"/><DashboardLink label="Skill tree & achievements" icon="skills" href="/skills"/><DashboardLink label="GitHub guide" icon="git" href="/github-guide"/><DashboardLink label="My portfolio" icon="portfolio" href="/portfolio"/><DashboardLink label="Weekly reports" icon="chart" href="/reports"/>{missions!==null&&<DashboardLink label="Progress PDF" icon="download" href="/documents/progress" download/>}</div></section>
 </aside></div>
 {review&&!reviewError&&<section id="week-one-feedback" className="dash-panel feedback-panel"><div className="dash-section-head"><h2>Week 1 instructor feedback</h2><span className="badge">{review.score}/100</span></div><p>{review.mastered?'Mastery demonstrated':'Further practice recommended'}</p><p className="lesson-text">{review.feedback}</p><div className="actions"><Link className="outline" href="/lab">Practice again</Link><Link className="outline" href="/reports">Weekly report</Link></div></section>}
 {courseFeedback.length>0&&<section className="dash-panel"><h2>Lesson feedback</h2>{courseFeedback.map(week=><DashboardLink key={week} icon="chat" label={'Week '+week+' feedback'} href={'/learn/week/'+week}/>)}</section>}
 </div>
}
