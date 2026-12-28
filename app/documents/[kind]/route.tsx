import {NextRequest,NextResponse} from 'next/server'
import {Document,Page,Text,View,StyleSheet,renderToBuffer} from '@react-pdf/renderer'
import {missions} from '@/lib/curriculum'
import {configured,supabase} from '@/lib/supabase/server'
export const runtime='nodejs'
const styles=StyleSheet.create({page:{padding:44,fontSize:11,color:'#152620',fontFamily:'Helvetica',lineHeight:1.55},brand:{fontSize:13,fontWeight:'bold',color:'#226544',letterSpacing:1.4},heading:{fontSize:24,fontWeight:'bold',marginTop:24,marginBottom:12},muted:{fontSize:10,color:'#53675e',marginBottom:14},row:{padding:10,borderBottomWidth:1,borderBottomColor:'#d6dfd9'},label:{fontSize:9,color:'#53675e',marginBottom:2},value:{fontSize:12},notice:{backgroundColor:'#e8f3e8',padding:12,marginTop:22},footer:{position:'absolute',bottom:32,left:44,right:44,fontSize:9,color:'#53675e'}})
export async function GET(_request:NextRequest,{params}:{params:Promise<{kind:string}>}){
 const {kind}=await params
 if(!['application','admission','progress'].includes(kind))return new NextResponse('Not found',{status:404})
 if(!configured())return new NextResponse('Not available',{status:503})
 const db=await supabase(),{data:{user},error}=await db.auth.getUser()
 if(error||!user)return new NextResponse('Unauthorized',{status:401})
 if(kind==='progress'){
  const {data:e,error:ee}=await db.from('enrollments').select('learner_code,programme,active').eq('user_id',user.id).maybeSingle()
  if(ee||!e?.active)return new NextResponse('Not authorized',{status:403})
  const {data:rows,error:pe}=await db.from('learning_progress').select('step,score,completed,attempts').eq('user_id',user.id).order('step')
  if(pe)return new NextResponse('Progress unavailable',{status:503})
  const count=(rows||[]).filter(r=>r.completed).length
  const report=<Document><Page size="A4" style={styles.page}><Text style={styles.brand}>SHADOWROOT ACADEMY / TASKHUB</Text><Text style={styles.heading}>Learning progress report</Text><Text style={styles.muted}>{e.learner_code} · {e.programme==='private'?'Private mentorship':'Free cohort'} · Cohort 01</Text><View style={styles.notice}><Text>Week 1: {count} of 6 missions completed ({Math.round(count/6*100)}%)</Text><Text>Generated {new Date().toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka'})} · CAT</Text></View>{missions.map((m,i)=>{const r=rows?.find(x=>x.step===i+1);return <View key={m.id} style={styles.row}><Text style={styles.label}>Mission {i+1} · {m.stage}</Text><Text style={styles.value}>{m.title}</Text><Text>{r?(r.completed?'Passed':'Needs improvement')+' | '+r.score+'% | '+r.attempts+' attempt(s)':'Not yet attempted'}</Text></View>})}<View style={styles.notice}><Text>All required checks must pass to unlock the next mission. Automated structural checks and reflection completion are formative, not a certification of competency. Future weeks are not yet released.</Text></View><Text style={styles.footer}>Private learner record · Do not publish without permission.</Text></Page></Document>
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
