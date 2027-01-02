export const dynamic = "force-dynamic";
import Link from 'next/link'
import {requireUser} from '@/lib/access'
import {redirect} from 'next/navigation'
import {Shell,Notice} from '@/components/shell'
import {Icon} from '@/components/icon'
import {workspaceIdentity} from '@/lib/workspace-identity'
import {submitEvidence} from '@/app/actions'
import {LearnerDashboard} from '@/components/learner-dashboard'
import {accountIntent,programmePreference} from '@/lib/auth-flow'
import {nextCourse} from '@/lib/course-publishing'
import {knownReadiness,passedMissions,learnerNextAction} from '@/lib/classroom-readiness'
import {applicantState,applicantCopy} from '@/lib/applicant-status'
import {upcomingClasses} from '@/lib/upcoming-classes'
export default async function Workspace({searchParams}:{searchParams:Promise<{message?:string,view?:string,programme?:string}>}){
 const {db,user}=await requireUser(),{message,view,programme}=await searchParams
 const {data:staff,error:staffError}=await db.from('instructors').select('user_id').eq('user_id',user.id).maybeSingle()
 if(staff)redirect('/instructor')
 const {data:e,error:enrollmentError}=await db.from('enrollments').select('*').eq('user_id',user.id).maybeSingle()
 if(staffError||enrollmentError)return <Shell title="Workspace" applicant><Notice error text="Unable to verify workspace access. Please refresh or contact the academy."/></Shell>
 if(!e?.active){
  const {data:a,error:applicationError}=await db.from('applications').select('id,display_name,programme,status,submitted_at,age_band,guardian_verified,payment_confirmed_at').eq('user_id',user.id).maybeSingle()
  if(applicationError)return <Shell title="Overview" applicant><Notice error text="Unable to load your application. Please refresh or contact the academy."/></Shell>
  const state=applicantState(a?.status??null,!!e&&!e.active),copy=applicantCopy[state],identity=workspaceIdentity(a?.display_name)
  return <Shell title="Overview" applicant identity={identity}><section className="hero dashboard-hero"><div className="hero-copy"><div className="eyebrow">Cohort 01 · Applicant portal</div><h1>{identity?'Welcome, '+identity.firstName+'.':'Welcome to the Academy.'}</h1><p>Manage your application and follow the next steps toward your learning workspace.</p><div className="actions"><Link className="primary" href={a?'/apply':programme==='free'||programme==='private'?'/apply?programme='+programme:'/apply'}>{a?'View my application':'Complete application'} ↗</Link><Link className="outline" href="/demo/index.html">Try public practice</Link></div></div><div className="hero-art"><div className="diagram"><div className="diagram-top"><i/><i/><i/><b>Admission progress</b></div><div className="diagram-task"><Icon name="check" className="sq"/> Account created</div><div className="diagram-task"><Icon name={a?'check':'clock'} className="sq"/> Application submitted</div><div className="diagram-task"><Icon name={a?.status==='approved'?'check':'clock'} className="sq"/> Instructor approval</div><div className="diagram-task"><Icon name="lock" className="sq"/> Active learning access</div></div></div></section>
   {message==='application-submitted'&&a&&<Notice text="Application received. You can track its status below; if the free cohort is full, you are on the waitlist."/>}
   {message==='admission-required'&&<Notice text="Official lessons and project submissions unlock after your enrollment is approved and active."/>}
   <div className="stats"><div className="card"><span className="stat-label">Application status</span><div className="stat-num">{copy.label}</div></div><div className="card"><span className="stat-label">Programme</span><div className="stat-num">{a?a.programme==='free'?'Free cohort':'Private':accountIntent(user.user_metadata)?programmePreference(user.user_metadata)==='private'?'Private preference':'Free preference':'Not selected'}</div></div><div className="card"><span className="stat-label">First class</span><div className="stat-num">04 Jan</div><small className="muted">Monday · 2027</small></div></div>
   <div className="resource-grid"><section className="card"><h2>{copy.title}</h2><p>{copy.description}</p>{a?.programme==='private'&&a.status!=='approved'&&<div className="callout"><b>Payment confirmation required</b><p>Arrange payment with the instructor. If you have already paid, do not pay again; ask the instructor to verify your existing payment. Your private dashboard unlocks after approval.</p></div>}{a&&<><span className="section-label">Submitted</span><strong>{new Date(a.submitted_at).toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka'})}</strong><p className="formsection">Guardian verification: {a.age_band==='adult'?'Not required':a.guardian_verified?'Verified':'Pending'}</p><div className="actions"><a className="outline" href="/documents/application">Download application PDF</a></div></>}</section><section className="card"><h2>Prepare for Week 1</h2><p>You can explore the fictional public demo while you wait. It is separate from official learner records and does not grant enrollment.</p><div className="actions"><Link href="/demo/index.html" className="outline">Open public demo</Link><a className="linktext" href="https://wa.me/260979501830">Contact Academy</a></div></section></div>
  </Shell>
 }
 const [{data:s,error:submissionError},{data:profile,error:profileError}]=await Promise.all([
 db.from('submissions').select('reflection,code,updated_at').eq('user_id',user.id).eq('lesson_key','week-1').maybeSingle(),
 db.from('applications').select('display_name').eq('user_id',user.id).eq('id',e.application_id).maybeSingle()
 ])
 const identity=profileError?null:workspaceIdentity(profile?.display_name)
 const isPrivate=e.programme==='private'
 const evidence=view==='evidence'||['saved','invalid-evidence','save-failed'].includes(message||'')
 if(evidence)return <Shell title="My submissions" programme={e.programme} identity={identity}><div className="lessonhead"><div className="eyebrow">Week 01 · Project evidence</div><h1>My submissions</h1><p>Save your work privately so the instructor can review it. Progress in the practice lab is not automatically submitted.</p></div><div className="card"><div className="sectionhead" style={{marginTop:0}}><h2>TaskHub first page</h2><span className="badge">{submissionError?'Unavailable':s?'Saved':'Not submitted'}</span></div>{s&&<p>Last saved: {new Date(s.updated_at).toLocaleString('en-GB',{timeZone:'Africa/Lusaka'})} CAT</p>}{message&&<Notice text={message==='saved'?'Evidence saved to your account.':message==='invalid-evidence'?'Add a reflection of at least 20 characters; code must be under 25,000 characters.':'Unable to save. Try again.'} error={message!=='saved'}/>}
 {submissionError?<Notice error text="Unable to load your saved evidence. Refresh before editing."/>:<form action={submitEvidence}><label htmlFor="reflection">Explain what you built and tested</label><textarea id="reflection" name="reflection" defaultValue={s?.reflection||''} minLength={20} maxLength={1500} required placeholder="What did you build? What did you test? What security requirement matters?"/><label htmlFor="code">Paste your fictional HTML code</label><textarea id="code" name="code" defaultValue={s?.code||''} maxLength={25000} spellCheck={false} style={{fontFamily:'monospace',minHeight:220}}/><div className="actions"><button className="primary">Save evidence</button><Link className="outline" href="/lab">Return to practice</Link></div></form>}</div></Shell>
 const {data:progress,error:progressError}=await db.from('learning_progress').select('*').eq('user_id',user.id)
 const rows=progress||[],done=passedMissions(rows).length
 const [{data:available,error:availableError},{data:courseAttempts,error:attemptsError}]=await Promise.all([db.from("course_lessons").select("week,title").not("published_at","is",null).order("week"),db.from("course_attempts").select("week,completed,feedback").eq("user_id",user.id)])
 const {data:visibleClasses,error:classesError}=await db.from('live_classes').select('id,title,starts_at,duration,shared_orientation,status').eq('status','scheduled').order('starts_at')
 const nextClass=classesError?undefined:upcomingClasses(visibleClasses||[])[0]
 const nextWeek=availableError||attemptsError||progressError?null:nextCourse(available||[],courseAttempts||[]),feedback=(courseAttempts||[]).filter(a=>a.feedback)
 const [readiness,review,plan]=await Promise.all([
 db.from('learner_checklist').select('item,completed').eq('user_id',user.id),
 db.from('week_one_reviews').select('score,mastered,feedback').eq('user_id',user.id).maybeSingle(),
 isPrivate?db.from('private_learning_plans').select('user_id').eq('user_id',user.id).maybeSingle():Promise.resolve({data:null,error:null})
 ])
 const ready=knownReadiness(readiness.data||[]).length
 const nextActionError=readiness.error||review.error||plan.error||progressError||availableError||attemptsError
 const action=learnerNextAction({ready,missions:done,programme:e.programme,reviewed:!!review.data,mastered:review.data?.mastered,hasPlan:!!plan.data,nextWeek})
 const availableLesson=nextWeek?available?.find(l=>l.week===nextWeek):null
 return <Shell title={isPrivate?'Mentorship dashboard':'Learner dashboard'} programme={e.programme} identity={identity}><LearnerDashboard identity={identity} programme={e.programme} learnerCode={e.learner_code} rows={rows} missions={progressError?null:done} readiness={readiness.error?null:ready} action={nextActionError?null:action} session={nextClass} sessionError={!!classesError} review={review.error?null:review.data} reviewError={!!review.error} nextWeek={availableLesson?{week:availableLesson.week,title:availableLesson.title}:null} courseFeedback={feedback.map(a=>a.week)}/></Shell>
}
