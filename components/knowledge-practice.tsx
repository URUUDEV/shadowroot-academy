'use client'
import {useState} from 'react'
import {knowledgeChecks,checkAnswer} from '@/lib/learning-coach'
export function KnowledgePractice({step}:{step:number}){
 const questions=knowledgeChecks[step]||[]
 const [answers,setAnswers]=useState<Record<string,number>>({})
 const [solved,setSolved]=useState<string[]>([])
 if(!questions.length)return null
 return <section className="card formsection knowledge-practice"><div className="sectionhead"><h2>Apply the idea · knowledge check</h2><span className="badge">{solved.length}/{questions.length} correct</span></div><p>Try these new situations before submitting your official mission. Answers and hints are private to this page and not saved or graded.</p><div className="bar" aria-hidden="true"><span style={{width:100*solved.length/questions.length+'%'}}/></div>{questions.map((q,i)=>{
 const selected=answers[q.id],result=checkAnswer(q,selected),passed=solved.includes(q.id)
 return <fieldset key={q.id} className="predict-question"><legend>Scenario {i+1} of {questions.length}</legend><p>{q.scenario}</p><div className="choices">{q.choices.map((c,n)=><button type="button" key={n} className={'choice '+(selected===n?'selected':'')} aria-pressed={selected===n} disabled={passed} onClick={()=>{setAnswers(old=>({...old,[q.id]:n}));if(checkAnswer(q,n)?.correct)setSolved(old=>old.includes(q.id)?old:[...old,q.id])}}>{c}</button>)}</div>{result&&<p role="status" className={'feedback '+(!result.correct?'bad':'')}>{result.correct?'Correct. '+result.message:'Try again. '+result.message}</p>}</fieldset>
 })}{solved.length===questions.length&&<div className="callout" role="status"><b>Practice complete</b><p>Explain why each answer makes sense in your own words, then complete the official mission below.</p></div>}<button type="button" className="outline" onClick={()=>{setAnswers({});setSolved([])}}>Restart practice</button></section>
}
