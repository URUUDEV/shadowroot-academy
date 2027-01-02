import {parseProject} from '@/lib/frontend-lab'
export function FrontendEvidence({evidence}:{evidence:string}){
 const p=parseProject(evidence)
 if(!p)return <><p>Unstructured or invalid evidence. Inspect the original submission.</p><pre className="guide-code">{evidence}</pre></>
 return <div className="stack"><details><summary>index.html</summary><pre className="guide-code">{p.html}</pre></details><details><summary>style.css</summary><pre className="guide-code">{p.css}</pre></details><details><summary>app.js</summary><pre className="guide-code">{p.js}</pre></details><div className="callout"><b>Recorded tests</b><p className="lesson-text">{p.notes||'No test notes supplied.'}</p></div></div>
}
