'use client'
import {useState} from 'react'
import {guideFor,topicLabels,helpTopics,type HelpTopic,DAILY_LEARNER_LIMIT} from '@/lib/tutor'
export function TutorCoach({step,initialTopic='explain',externalEnabled=false}:{step:number;initialTopic?:HelpTopic;externalEnabled?:boolean}){
 const [topic,setTopic]=useState<HelpTopic>(initialTopic),[opened,setOpened]=useState(false),[answer,setAnswer]=useState(''),[busy,setBusy]=useState(false),[status,setStatus]=useState('')
 const guide=guideFor(step,topic)
 if(!guide)return null
 function downloadGuide(){
  if(!guide)return
  const url=URL.createObjectURL(new Blob(['SHADOWROOT ACADEMY — ROOT GUIDED PRACTICE\nMission '+step+'\n\n'+guide.title+'\n'+guide.hint+'\n\nTRY YOURSELF\n'+guide.tryNext+'\n\nCHECK YOUR UNDERSTANDING\n'+guide.check+'\n\nFictional data only. Complete official submissions online.'],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='shadowroot-mission-'+step+'-'+topic+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 function select(t:HelpTopic){setTopic(t);setOpened(false);setAnswer('');setStatus('')}
 async function requestAI(){
  if(busy||!opened||!externalEnabled)return
  setBusy(true);setAnswer('');setStatus('')
  try{
   const response=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({step,topic})})
   const result=await response.json()
   if(response.ok&&typeof result.hint==='string'){setAnswer(result.hint);setStatus('AI-generated explanation — verify it with your instructor.')}
   else setStatus(response.status===429?'Today’s AI allowance has been reached. Continue with the free guide.':'AI help is unavailable. Your free guide remains available.')
  }catch{setStatus('Could not reach the AI service. Use the free guide.')}finally{setBusy(false)}
 }
 return <section className="card formsection tutor-coach"><div className="sectionhead"><h2>ROOT learning tutor</h2><span className="badge">Guided practice</span></div><p>Choose what you need help with. Try the suggestion yourself, then explain the result.</p><div className="actions">{helpTopics.map(t=><button key={t} type="button" className={topic===t?'primary':'outline'} aria-pressed={topic===t} disabled={busy} onClick={()=>select(t)}>{topicLabels[t]}</button>)}</div><button type="button" className="outline" disabled={busy} onClick={()=>setOpened(v=>!v)}>{opened?'Hide guide':'Reveal free guide'}</button>{opened&&<div className="callout"><h3>{guide.title}</h3><p>{guide.hint}</p><h3>Try this yourself</h3><p>{guide.tryNext}</p><h3>Check your understanding</h3><p>{guide.check}</p><button className="outline" type="button" onClick={downloadGuide}>Save text guide for offline revision</button>{externalEnabled?<><p className="minorwarning">Optional AI: sends only a fixed course question. Up to {DAILY_LEARNER_LIMIT} requests per day, subject to the academy limit. No submitted code or personal details are sent.</p><button className="outline" type="button" disabled={busy} onClick={requestAI}>{busy?'Requesting explanation…':'Ask AI for another explanation'}</button></>:<p className="minorwarning">The free guide is always available. Live AI is not available to this account.</p>}{status&&<p role="status">{status}</p>}{answer&&<p className="lesson-text">{answer}</p>}</div>}</section>
}
