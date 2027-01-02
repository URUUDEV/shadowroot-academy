import React from 'react'
import {Document,Page,Text,View,Image,StyleSheet} from '@react-pdf/renderer'
import type {ShowcaseProject} from './portfolio-showcase'
const s=StyleSheet.create({
 page:{padding:38,paddingBottom:52,color:'#172b20',backgroundColor:'#fff',fontFamily:'Helvetica',fontSize:10,lineHeight:1.35},
 masthead:{backgroundColor:'#10291b',padding:18,borderRadius:6,marginBottom:15,color:'#fff'},
 brand:{fontSize:10,letterSpacing:1.3,color:'#b3e39b',fontWeight:'bold',marginBottom:7},
 title:{fontSize:23,fontWeight:'bold',lineHeight:1.2,marginBottom:5},sub:{fontSize:10,color:'#d2e8d8'},
 section:{marginTop:10},label:{fontSize:9,color:'#41644c',fontWeight:'bold',marginBottom:4,letterSpacing:.5},
 body:{fontSize:10,lineHeight:1.4},status:{backgroundColor:'#eaf3e9',padding:10,borderRadius:4,fontSize:10,marginBottom:6},
 screenshot:{width:'100%',height:175,objectFit:'contain',backgroundColor:'#f0f3f0',borderWidth:1,borderColor:'#dbe3db',marginTop:5},
 note:{fontSize:9,color:'#54685b',marginTop:12},footer:{position:'absolute',bottom:24,left:38,right:38,fontSize:8,color:'#627467',borderTopWidth:1,borderTopColor:'#d5dfd6',paddingTop:6}
})
/** The export deliberately has no account identifier, raw source, assessor comments, or automatic remote image loads. */
export function portfolioDocument({projects,author}:{projects:ShowcaseProject[];author:string}){
 return <Document title="Shadowroot Academy Project Portfolio" author={author||'Shadowroot Academy learner'}>
 {projects.map((p,i)=><Page key={i} size="A4" style={s.page}>
 <View style={s.masthead}><Text style={s.brand}>SHADOWROOT ACADEMY / PROJECT PORTFOLIO</Text><Text style={s.title}>{p.title}</Text><Text style={s.sub}>{author||'Student project showcase'} | Project {i+1} of {projects.length}</Text></View>
 <View style={s.status}><Text>Recorded status: {p.status}{p.score===null?'':' | '+p.score+'% automatic score'}</Text></View>
 <View style={s.section}><Text style={s.label}>PROJECT SUMMARY (LEARNER NOTES)</Text><Text style={s.body}>{p.summary||'No showcase summary provided.'}</Text></View>
 <View style={s.section}><Text style={s.label}>TESTING AND SECURITY NOTES (LEARNER NOTES)</Text><Text style={s.body}>{p.tests||'No showcase test notes provided.'}</Text></View>
 {p.repository&&<View style={s.section}><Text style={s.label}>REPOSITORY (LEARNER PROVIDED, NOT VERIFIED)</Text><Text style={s.body}>{p.repository}</Text></View>}
 {p.screenshot&&<View style={s.section} wrap={false}><Text style={s.label}>PROJECT SCREENSHOT (LEARNER PROVIDED)</Text><Image src={p.screenshot} style={s.screenshot}/></View>}
 <Text style={s.note}>This is a learner-assembled showcase of saved course project evidence. Automatic scores and submissions do not certify professional competency. Repository links, notes and screenshots have not been independently verified.</Text>
 <Text fixed style={s.footer} render={({pageNumber,totalPages})=>'Shadowroot Academy | Student project showcase | '+pageNumber+' / '+totalPages}/>
 </Page>)}
 </Document>
}
