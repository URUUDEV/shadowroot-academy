'use client'
import React,{useId,useRef,useState,type ReactNode} from 'react'
import {Icon} from './icon'
import {lessonPhases,adjacentPhase,type LessonPhase} from '../lib/lesson-flow'

/** All panels remain mounted so moving between explanation and code never erases an in-page draft. */
export function LessonFlow({initial='learn',learn,practice,submit}:{initial?:LessonPhase;learn:ReactNode;practice:ReactNode;submit:ReactNode}){
 const [phase,setPhase]=useState(initial)
 const id=useId(), headings=useRef<Partial<Record<LessonPhase,HTMLHeadingElement|null>>>({})
 const content={learn,practice,submit}
 function change(next:LessonPhase){
  setPhase(next)
  requestAnimationFrame(()=>headings.current[next]?.focus())
 }
 const previous=adjacentPhase(phase,-1),next=adjacentPhase(phase,1)
 return <div className="lesson-flow">
  <nav className="lesson-phase-nav" aria-label="Lesson sections">
   {lessonPhases.map((p,i)=><button type="button" className={'lesson-phase '+(p.id===phase?'selected':'')} key={p.id} aria-current={p.id===phase?'step':undefined} aria-controls={id+'-'+p.id} onClick={()=>change(p.id)}><span className="phase-icon"><Icon name={p.icon} size={20}/></span><span className="phase-copy"><strong>{i+1}. {p.title}</strong><small>{p.description}</small></span></button>)}
  </nav>
  {lessonPhases.map(p=><section key={p.id} id={id+'-'+p.id} className="lesson-phase-panel" hidden={p.id!==phase} aria-labelledby={id+'-'+p.id+'-heading'}>
   <div className="lesson-panel-heading"><h2 ref={el=>{headings.current[p.id]=el}} tabIndex={-1} id={id+'-'+p.id+'-heading'}>{p.title}</h2><span className="muted">{p.description}</span></div>
   {content[p.id]}
  </section>)}
  <div className="lesson-phase-footer"><p>Switch sections freely. Only a successful official submission unlocks the next lesson. Download your code before leaving this page.</p><div className="actions">{previous&&<button type="button" className="outline" onClick={()=>change(previous)}>Back: {lessonPhases.find(p=>p.id===previous)?.title}</button>}{next&&<button type="button" className="primary" onClick={()=>change(next)}>{lessonPhases.find(p=>p.id===next)?.title}<Icon name="arrow" size={16}/></button>}</div></div>
 </div>
}
