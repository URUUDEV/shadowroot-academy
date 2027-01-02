import {NextRequest,NextResponse} from 'next/server'
import {Document,Page,Text,View,StyleSheet,renderToBuffer} from '@react-pdf/renderer'
import {missions,weeks} from '@/lib/curriculum'
import {reportWeek,weekWindow,attendanceSummary,dateInWeek} from '@/lib/portfolio-report'
import {weeklyReportDocument} from '@/lib/weekly-report-document'
import {configured,supabase} from '@/lib/supabase/server'
export const runtime='nodejs'
const styles=StyleSheet.create({page:{padding:44,fontSize:11,color:'#152620',fontFamily:'Helvetica',lineHeight:1.55},brand:{fontSize:13,fontWeight:'bold',color:'#226544',letterSpacing:1.4},heading:{fontSize:24,fontWeight:'bold',marginTop:24,marginBottom:12},muted:{fontSize:10,color:'#53675e',marginBottom:14},row:{padding:10,borderBottomWidth:1,borderBottomColor:'#d6dfd9'},label:{fontSize:9,color:'#53675e',marginBottom:2},value:{fontSize:12},notice:{backgroundColor:'#e8f3e8',padding:12,marginTop:22},footer:{position:'absolute',bottom:32,left:44,right:44,fontSize:9,color:'#53675e'}})
export async function GET(_request:NextRequest,{params}:{params:Promise<{kind:string}>}){
 const {kind}=await params
 if(!['application','admission','progress','weekly'].includes(kind))return new NextResponse('Not found',{status:404})
 if(!configured())return new NextResponse('Not available',{status:503})
 const db=await supabase(),{data:{user},error}=await db.auth.getUser()
 if(error||!user)return new NextResponse('Unauthorized',{status:401})
 if(kind==='weekly'){
  const week=reportWeek(_request.nextUrl.searchParams.get('week'))
  if(week===null)return new NextResponse('Invalid programme week',{status:400})
  const {data:e,error:ee}=await db.from('enrollments').select('learner_code,programme,active').eq('user_id',user.id).maybeSingle()
  if(ee||!e?.active)return new NextResponse('Not authorized',{status:403})
  const window=weekWindow(week),title=weeks[week-1].title
  const [attendance,classes,practice,work,assessment]=await Promise.all([
   db.from('class_attendance').select('class_id,status').eq('user_id',user.id),
   db.from('live_classes').select('id,starts_at'),
   db.from('daily_practice').select('practice_date').eq('user_id',user.id).gte('practice_date',window.start).lte('practice_date',window.end),
   week===1?db.from('learning_progress').select('step,score,completed,attempts').eq('user_id',user.id).order('step'):db.from('course_attempts').select('week,score,completed,attempts').eq('user_id',user.id).eq('week',week),
   week===1?db.from('week_one_reviews').select('score,mastered,safety_ok').eq('user_id',user.id).maybeSingle():Promise.resolve({data:null,error:null})
  ])
  if(attendance.error||classes.error||practice.error||work.error||assessment.error)return new NextResponse('Weekly report unavailable',{status:503})
  const marked=(attendance.data||[]).flatMap(r=>{const c=classes.data?.find(c=>c.id===r.class_id);return c?[{status:r.status,starts_at:c.starts_at}]:[]})
  const counts=attendanceSummary(marked,week)
  const rows=week===1?missions.map((m,i)=>({label:'Mission '+(i+1)+': '+m.title,record:work.data?.find(r=>'step' in r&&r.step===i+1)})):[{label:weeks[week-1].deliverable,record:work.data?.[0]}]
  const practiceDays=(practice.data||[]).filter(r=>dateInWeek(r.practice_date,week)).length
  const report=weeklyReportDocument({week,title,learnerCode:e.learner_code,programme:e.programme,window,rows,counts,practiceDays,assessment:assessment.data,generated:new Date().toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka'})})
  const buffer=await renderToBuffer(report)
  // Filenames contain no user-provided values; response is never cached.
  return new NextResponse(new Uint8Array(buffer),{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Shadowroot_Week_'+week+'_Report.pdf"','Cache-Control':'private, no-store'}})
 }
 if(kind==='progress'){
  const {data:e,error:ee}=await db.from('enrollments').select('learner_code,programme,active').eq('user_id',user.id).maybeSingle()
  if(ee||!e?.active)return new NextResponse('Not authorized',{status:403})
  const {data:rows,error:pe}=await db.from('learning_progress').select('step,score,completed,attempts').eq('user_id',user.id).order('step')
  if(pe)return new NextResponse('Progress unavailable',{status:503})
  const count=(rows||[]).filter(r=>r.completed).length
  const {data:course,error:courseError}=await db.from('course_attempts').select('week,score,completed,attempts').eq('user_id',user.id).order('week')
  const report=<Document><Page size="A4" style={styles.page}><Text style={styles.brand}>SHADOWROOT ACADEMY / TASKHUB</Text><Text style={styles.heading}>Learning progress report</Text><Text style={styles.muted}>{e.learner_code} · {e.programme==='private'?'Private mentorship':'Free cohort'} · Cohort 01</Text><View style={styles.notice}><Text>Week 1: {count} of 6 missions completed ({Math.round(count/6*100)}%)</Text><Text>Generated {new Date().toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka'})} · CAT</Text></View>{missions.map((m,i)=>{const r=rows?.find(x=>x.step===i+1);return <View key={m.id} style={styles.row}><Text style={styles.label}>Mission {i+1} · {m.stage}</Text><Text style={styles.value}>{m.title}</Text><Text>{r?(r.completed?'Passed':'Needs improvement')+' | '+r.score+'% | '+r.attempts+' attempt(s)':'Not yet attempted'}</Text></View>})}<View style={styles.notice}><Text>All required checks must pass to unlock the next mission. Automated structural checks and reflection completion are formative, not a certification of competency. Later weeks require instructor release and earlier completed work.</Text></View><Text style={styles.footer}>Private learner record · Do not publish without permission.</Text></Page>{!courseError&&<Page size="A4" style={styles.page}><Text style={styles.brand}>SHADOWROOT ACADEMY / TASKHUB</Text><Text style={styles.heading}>Weekly project progress</Text><Text style={styles.muted}>{e.learner_code} · Weeks 2–8</Text>{weeks.slice(1).map(w=>{const r=course?.find(x=>x.week===w.week);return <View key={w.week} style={styles.row}><Text style={styles.label}>Week {w.week}</Text><Text style={styles.value}>{w.title}</Text><Text>{r?(r.completed?"Passed":"Needs improvement")+" | "+r.score+"% | "+r.attempts+" attempt(s)":"Not attempted"}</Text></View>})}<View style={styles.notice}><Text>Automated checks measure quiz correctness and the presence of learner evidence and reflection. Instructor feedback is available in the learning workspace. These marks do not certify code correctness.</Text></View><Text style={styles.footer}>Private learner record · Do not publish without permission.</Text></Page>}</Document>
  const buffer=await renderToBuffer(report)
  return new NextResponse(new Uint8Array(buffer),{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Shadowroot_Progress_'+e.learner_code+'.pdf"','Cache-Control':'private, no-store'}})
 }
 const {data:a}=await db.from('applications').select('id,display_name,programme,age_band,status,guardian_verified,submitted_at,agreement_version').eq('user_id',user.id).maybeSingle()
 if(!a)return new NextResponse('Not found',{status:404})
 const {data:e}=kind==='admission'?await db.from('enrollments').select('learner_code,programme,cohort,active,created_at').eq('user_id',user.id).maybeSingle():{data:null}
 if(kind==='admission'&&(!e?.active||a.status!=='approved'))return new NextResponse('Not authorized',{status:403})
 const isAdmission=kind==='admission', date=new Date(isAdmission?e!.created_at:a.submitted_at).toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka'})
 const rows=[['Reference',a.id],['Learning name',a.display_name],['Programme',a.programme==='free'?'Free cohort':'Private mentorship'],['Status',isAdmission?'Enrolled':a.status],['Date',date],['Guardian verification',a.age_band==='adult'?'Not required':a.guardian_verified?'Verified by instructor':'Pending'],['Agreement version',a.agreement_version],...(e?[['Learner ID',e.learner_code],['Cohort',e.cohort]]:[])]
 const doc=<Document><Page size="A4" style={styles.page}><Text style={styles.brand}>SHADOWROOT ACADEMY / TASKHUB</Text><Text style={styles.heading}>{isAdmission?'Enrollment confirmation':'Application record'}</Text><Text style={styles.muted}>Cohort 01 · Private learner document · Automatically generated</Text>{rows.map(([label,value])=><View style={styles.row} key={label}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View>)}<View style={styles.notice}><Text>{isAdmission?'This record confirms enrollment in Shadowroot Academy. Class and private session arrangements are communicated separately.':'This record confirms receipt of an application only. Access requires instructor approval and verified guardian consent for minors.'}</Text></View><Text style={styles.footer}>Shadowroot Academy · Build. Understand. Secure. · Do not publish private learner records.</Text></Page></Document>
 const buffer=await renderToBuffer(doc)
 return new NextResponse(new Uint8Array(buffer),{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="Shadowroot_${kind}_${a.id.slice(0,8)}.pdf"`,'Cache-Control':'private, no-store'}})
}
