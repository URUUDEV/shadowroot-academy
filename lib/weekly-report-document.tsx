import {Document,Page,Text,View,StyleSheet} from '@react-pdf/renderer'
type Result={score:number;completed:boolean;attempts:number}
type Props={week:number;title:string;learnerCode:string;programme:string;window:{start:string;end:string};rows:{label:string;record?:Result|null}[];counts:{present:number;late:number;excused:number;absent:number};practiceDays:number;assessment:{score:number;mastered:boolean;safety_ok:boolean}|null;generated:string}
const styles=StyleSheet.create({
 page:{padding:40,fontSize:10.5,color:'#152620',fontFamily:'Helvetica',lineHeight:1.4},
 brand:{fontSize:13,fontWeight:'bold',color:'#226544',letterSpacing:1.1},
 heading:{fontSize:23,fontWeight:'bold',marginTop:18,marginBottom:8},
 muted:{fontSize:9.5,color:'#53675e',marginBottom:8},
 row:{padding:8,borderBottomWidth:1,borderBottomColor:'#d6dfd9'},
 value:{fontSize:11,fontWeight:'bold'},
 notice:{backgroundColor:'#e8f3e8',padding:10,marginTop:12},
 footer:{position:'absolute',bottom:28,left:40,right:40,fontSize:9,color:'#53675e'}
})
export function weeklyReportDocument({week,title,learnerCode,programme,window,rows,counts,practiceDays,assessment,generated}:Props){
 const completed=rows.filter(r=>r.record?.completed).length,next=rows.find(r=>!r.record?.completed)
 return <Document><Page size="A4" style={styles.page}>
 <Text style={styles.brand}>SHADOWROOT ACADEMY / TASKHUB</Text>
 <Text style={styles.heading}>Week {week} performance report</Text>
 <Text style={styles.muted}>{title} | {learnerCode} | {programme==='private'?'Private mentorship':'Free cohort'}</Text>
 <Text style={styles.muted}>{window.start} to {window.end} CAT | Generated {generated}</Text>
 <View style={{...styles.notice,marginTop:0}}><Text>Required work: {completed}/{rows.length} passed | Practice days: {practiceDays}</Text><Text>Recorded attendance: {counts.present} present, {counts.late} late, {counts.excused} excused, {counts.absent} absent</Text></View>
 {rows.map(r=><View key={r.label} style={styles.row} wrap={false}><Text style={styles.value}>{r.label}</Text><Text>{r.record?(r.record.completed?'Passed':'Needs improvement')+' | '+r.record.score+'% | '+r.record.attempts+' attempt(s)':'Not attempted'}</Text></View>)}
 <View style={styles.notice} wrap={false}><Text>{week===1?'Instructor assessment: '+(assessment?assessment.score+'/100 | '+(assessment.mastered?'Mastery demonstrated':'Further practice required')+' | '+(assessment.safety_ok?'Safety confirmed':'Safety review needed'):'Not assessed'):'Instructor feedback is available in your learning workspace when provided.'}</Text><Text>Next step: {next?'Work on '+next.label+'.':'Review your results and follow the next available instructor-released lesson.'}</Text></View>
 <Text style={{...styles.muted,marginTop:12}}>Latest saved results for this course week; attendance and practice are dated within the scheduled week. Missing attendance is not an absence. Automatic scores are not certificates of competency.</Text>
 <Text style={styles.footer} fixed>Private learning record | Shadowroot Academy | Do not publish without permission.</Text>
 </Page></Document>
}
