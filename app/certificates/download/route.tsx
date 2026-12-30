import {NextResponse} from 'next/server'
import {Document,Page,Text,View,StyleSheet,renderToBuffer} from '@react-pdf/renderer'
import {configured,supabase} from '@/lib/supabase/server'
import {awardReadiness,certificateState} from '@/lib/certificate-plan'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
const s=StyleSheet.create({page:{padding:32,backgroundColor:'#f2f6eb',color:'#153827',fontFamily:'Helvetica'},frame:{borderWidth:3,borderColor:'#42714e',padding:36,textAlign:'center',flex:1,justifyContent:'center'},brand:{fontSize:14,letterSpacing:3,fontWeight:'bold',marginBottom:18},title:{fontFamily:'Times-Bold',fontSize:37,marginBottom:18},intro:{fontSize:13,marginBottom:8},name:{fontFamily:'Times-Bold',fontSize:30,marginBottom:20},course:{fontSize:19,fontWeight:'bold',marginBottom:18},text:{fontSize:12,marginBottom:8},line:{borderBottomWidth:1,borderBottomColor:'#42714e',marginVertical:20},note:{fontSize:10,marginTop:8,color:'#46604c'}})
export async function GET(){
 if(!configured())return new NextResponse('Not available',{status:503,headers})
 const db=await supabase(),{data:{user},error}=await db.auth.getUser()
 if(error||!user)return new NextResponse('Unauthorized',{status:401,headers})
 const [e,a,m,w]=await Promise.all([
  db.from('enrollments').select('learner_code,active,cohort').eq('user_id',user.id).maybeSingle(),
  db.from('certificate_awards').select('award_name,fee_zmw,reviewed_at,paid_at,serial').eq('user_id',user.id).maybeSingle(),
  db.from('learning_progress').select('step,completed').eq('user_id',user.id),
  db.from('course_attempts').select('week,completed').eq('user_id',user.id)
 ])
 if(e.error||a.error||m.error||w.error)return new NextResponse('Certificate unavailable',{status:503,headers})
 if(!e.data?.active||e.data.cohort!=='C01'||certificateState(awardReadiness(m.data||[],w.data||[]).readyForReview,a.data)!=='released'||!a.data?.paid_at||!a.data.serial)return new NextResponse('Certificate not released',{status:403,headers})
 const issued=new Date(a.data.paid_at).toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka'})
 const doc=<Document><Page size="A4" orientation="landscape" style={s.page}><View style={s.frame}>
 <Text style={s.brand}>SHADOWROOT ACADEMY</Text><Text style={s.title}>Certificate of Completion</Text><Text style={s.intro}>This is presented to</Text><Text style={s.name}>{a.data.award_name}</Text><Text style={s.intro}>for successfully completing</Text><Text style={s.course}>Full-stack Development with AI &amp; Cybersecurity Foundations</Text><Text style={s.text}>Cohort 01 · Instructor-reviewed completion</Text><View style={s.line}/><Text style={s.text}>Issued {issued} · Learner {e.data.learner_code}</Text><Text style={s.text}>Certificate ID: {a.data.serial}</Text><Text style={s.note}>Academy-issued completion recognition. Not an accredited qualification or professional certification.</Text><Text style={s.note}>Verification enquiries: Shadowroot Academy · WhatsApp +260 979 501 830</Text>
 </View></Page></Document>
 const buffer=await renderToBuffer(doc)
 return new NextResponse(new Uint8Array(buffer),{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Shadowroot_Academy_Certificate.pdf"'}})
}
