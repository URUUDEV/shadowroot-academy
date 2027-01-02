export const dynamic='force-dynamic'
import {requireInstructor} from '@/lib/access'
import {Shell,Notice} from '@/components/shell'
import {InstructorAnalytics} from '@/components/instructor-analytics'
import {analyticsFilter,interventionFilter,learningAnalytics} from '@/lib/learning-analytics'
export default async function Analytics({searchParams}:{searchParams:Promise<{programme?:string;view?:string}>}){
 const {db}=await requireInstructor('/instructor/analytics'),q=await searchParams
 const track=analyticsFilter(q.programme),view=interventionFilter(q.view)
 const learners=await db.from('enrollments').select('user_id,learner_code,programme,active,cohort').eq('active',true).eq('cohort','C01').order('learner_code')
 const ids=(learners.data||[]).map(l=>l.user_id)
 const empty={data:[],error:null}
 const [missions,attempts,reviews,released]=await Promise.all([
  ids.length?db.from('learning_progress').select('user_id,step,completed,score,attempts,updated_at').in('user_id',ids):Promise.resolve(empty),
  ids.length?db.from('course_attempts').select('user_id,week,completed,score,attempts,updated_at,feedback').in('user_id',ids):Promise.resolve(empty),
  ids.length?db.from('week_one_reviews').select('user_id,score,mastered,safety_ok').in('user_id',ids):Promise.resolve(empty),
  db.from('course_lessons').select('week,title').not('published_at','is',null)
 ])
 const failed=[learners,missions,attempts,reviews,released].some(r=>r.error)
 return <Shell title="Learning analytics" instructor>{failed?<><div className="lessonhead"><h1>Learning analytics</h1></div><Notice error text="Unable to verify learning evidence. No counts or support recommendations can be shown until the records load. Refresh before acting."/></>:<InstructorAnalytics groups={learningAnalytics({learners:learners.data||[],missions:missions.data||[],weeks:attempts.data||[],reviews:reviews.data||[],released:released.data||[]})} track={track} view={view}/>}</Shell>
}
