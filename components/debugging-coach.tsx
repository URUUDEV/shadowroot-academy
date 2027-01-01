'use client'
import {useState} from 'react'
import {missingHtmlChecks} from '@/lib/learning-coach'
function Hint({name,hints}:{name:string,hints:readonly string[]}){
 const [level,setLevel]=useState(0)
 return <div className="coach-hint"><strong>{name}</strong><p>{hints.slice(0,level).map((hint,i)=><span key={hint} className="coach-tip"><small>{['Think','Locate','Try'][i]}</small>{hint}</span>)}</p><button type="button" className="outline" disabled={level===hints.length} onClick={()=>setLevel(v=>Math.min(v+1,hints.length))}>{['Show thinking hint','Show where to look','Show a practical hint','All hints shown'][level]}</button></div>
}
export function DebuggingCoach({checks}:{checks:Record<string,boolean>}){
 const missing=missingHtmlChecks(checks)
 return <section className="debug-coach"><h3>Debugging coach</h3>{missing.length?<><p>Choose a missing check, predict the cause, reveal one hint at a time, then edit and run again.</p>{missing.map(({name,hints})=><Hint key={name} name={name} hints={hints}/>)}</>:<p>All five visible checks pass. Try changing one list item, then run again and explain what changed. The preview does not verify saving, permissions or JavaScript.</p>}</section>
}
