'use client'
import {useState} from 'react'
import {reviewScenarios,projectChecks,checklistReport} from '@/lib/week-three-learning'
export function ProjectSecurityChecklist({practice=false}:{practice?:boolean}){
 const [answers,setAnswers]=useState<Record<number,number>>({})
 const [checked,setChecked]=useState<string[]>([])
 function download(){
  const url=URL.createObjectURL(new Blob([checklistReport(checked)],{type:'text/plain;charset=utf-8'}))
  const anchor=document.createElement('a');anchor.href=url;anchor.download='taskhub-project-self-review.txt';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <section className="card formsection"><h2>{practice?'Review before you build':'Project security self-review'}</h2>
 {practice&&<><p>Read this sample suggestion: “Put a database secret in app.js and use HTML insertion for the task name.” Do not run it. Replace risky ideas with safer alternatives and explain why.</p>{reviewScenarios.map((q,i)=><fieldset className="predict-question" key={q.question}><legend>Situation {i+1}</legend><p>{q.question}</p><div className="choices">{q.choices.map((c,j)=><button type="button" className={'choice '+(answers[i]===j?'selected':'')} aria-pressed={answers[i]===j} key={c} onClick={()=>setAnswers(a=>({...a,[i]:j}))}>{c}</button>)}</div>{answers[i]!==undefined&&<p role="status" className={'feedback '+(answers[i]!==q.correct?'bad':'')}>{answers[i]===q.correct?'Correct. '+q.why:'Try again. Think about what must remain safe, private and testable.'}</p>}</fieldset>)}</>}
 <h3>Check your own work</h3><p>Only tick items you have actually checked. This is a reusable self-review, not an official security assessment or grade. It resets on reload; download a copy before leaving.</p>
 <p role="status">{checked.length} of {projectChecks.length} reviewed</p><div className="bar"><span style={{width:(checked.length/projectChecks.length*100)+'%'}}/></div>
 <div className="choices">{projectChecks.map(c=><label className="choice" key={c.id}><input type="checkbox" checked={checked.includes(c.id)} onChange={e=>setChecked(prev=>e.target.checked?[...prev,c.id]:prev.filter(id=>id!==c.id))}/>{c.label}</label>)}</div>
 <div className="actions"><button className="primary" type="button" onClick={download}>Download self-review</button></div>
 </section>
}
