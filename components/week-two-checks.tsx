'use client'
import {useState} from 'react'
import {weekTwoChecks} from '@/lib/week-two-learning'
export function WeekTwoChecks(){
 const [answers,setAnswers]=useState<Record<number,number>>({})
 return <section className="card formsection"><h2>Predict before you build</h2><p>Optional practice. Explain each result in your own words; these questions do not change official grades.</p>{weekTwoChecks.map((q,i)=><fieldset className="predict-question" key={q.question}><legend>Situation {i+1}</legend><p>{q.question}</p><div className="choices">{q.choices.map((c,j)=><button type="button" className={'choice '+(answers[i]===j?'selected':'')} aria-pressed={answers[i]===j} key={c} onClick={()=>setAnswers(a=>({...a,[i]:j}))}>{c}</button>)}</div>{answers[i]!==undefined&&<p role="status" className={'feedback '+(answers[i]!==q.correct?'bad':'')}>{answers[i]===q.correct?'Correct. '+q.why:'Try again. Consider which part handles structure, presentation, behavior or storage.'}</p>}</fieldset>)}</section>
}
