'use client'
import {useState} from 'react'
import {simulateRequest,type Viewer,type RequestAction} from '@/lib/week-one-learning'
export function RequestSimulator(){
 const [viewer,setViewer]=useState<Viewer>('owner')
 const [action,setAction]=useState<RequestAction>('read')
 const [result,setResult]=useState<ReturnType<typeof simulateRequest>|null>(null)
 function changeViewer(value:Viewer){setViewer(value);setResult(null)}
 function changeAction(value:RequestAction){setAction(value);setResult(null)}
 return <section className="card formsection request-simulator"><span className="section-label">Interactive demonstration</span><h2>What happens when you request a task?</h2><p>Task #42 belongs to a fictional learner. Try a request as different users and observe what the backend decides. No real accounts, data or requests are used.</p>
 <div className="request-controls"><label>Who is requesting?<select value={viewer} onChange={e=>changeViewer(e.target.value as Viewer)}><option value="owner">Task owner (signed in)</option><option value="other">Another learner (signed in)</option><option value="guest">Guest (not signed in)</option></select></label><label>What do they want to do?<select value={action} onChange={e=>changeAction(e.target.value as RequestAction)}><option value="read">Read task</option><option value="edit">Mark task completed</option></select></label></div>
 <button type="button" className="primary" onClick={()=>setResult(simulateRequest(viewer,action))}>Send simulated request →</button>
 {result&&<div className="request-results" aria-live="polite"><div><span className="section-label">Browser</span><code>{result.request}</code><p>Asks the backend for a task.</p></div><div><span className="section-label">Backend</span><strong className={result.status===200?'request-pass':'request-block'}>{result.status} {result.status===200?'OK':result.status===401?'Unauthorized':'Forbidden'}</strong><p>{result.explanation}</p></div><div><span className="section-label">Database / response</span><strong>{result.databaseVisited?'Task: '+result.task:'Task data not returned'}</strong><p>{result.databaseVisited?'Fictional response returned to the browser.':'In this simplified example, the request stops before task data is fetched.'}</p></div></div>}
 <p className="minorwarning">Try all three viewers, then tell someone why a hidden button is not enough to protect data. This practice does not affect your official score.</p></section>
}
