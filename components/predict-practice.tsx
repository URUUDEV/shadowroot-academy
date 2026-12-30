'use client'
import {useState} from 'react'
import {predictions} from '@/lib/teaching'
export function PredictPractice(){
 const [answers,setAnswers]=useState<Record<number,number>>({})
 const completed=Object.keys(answers).length
 return <section className="card formsection"><div className="sectionhead"><h2>Predict before you build</h2><span className="stage">{completed}/3 explored</span></div><p>Try these everyday scenarios. Choose an answer, then read why. This practice is not part of your official grade.</p>{predictions.map((p,i)=><fieldset key={p.question} className="predict-question"><legend>{p.question}</legend><div className="choices">{p.options.map((o,j)=><label className="choice" key={o}><input type="radio" name={'predict-'+i} checked={answers[i]===j} onChange={()=>setAnswers(a=>({...a,[i]:j}))}/>{o}</label>)}</div>{answers[i]!==undefined&&<div className="callout" role="status"><b>{answers[i]===p.answer?'Correct — here is why':'Think again'}</b><p>{p.explanation}</p></div>}</fieldset>)}<button type="button" className="outline" onClick={()=>setAnswers({})}>Reset practice</button></section>
}
