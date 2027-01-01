'use client'
import {practiceChecks} from '@/lib/html-practice'
import {useState} from 'react'
import {DebuggingCoach} from './debugging-coach'
import {SourceEditor} from './source-editor'
const tags=new Set(['h1','h2','h3','p','ul','ol','li','label','input','button','div','section','main','header','footer','strong','em','br','span'])
function preview(code:string){
 // Template parsing is inert; never mount raw student markup or load its resources.
 const doc=document.createElement('template');doc.innerHTML=code
 function copy(node:Node):Node|null{
  if(node.nodeType===Node.TEXT_NODE)return document.createTextNode(node.textContent||'')
  if(node.nodeType!==Node.ELEMENT_NODE)return null
  const el=node as Element,tag=el.localName
  if(!tags.has(tag))return null
  const out=document.createElement(tag)
  if(tag==='input'||tag==='button')out.setAttribute('disabled','')
  if(tag==='input'&&el.hasAttribute('placeholder'))out.setAttribute('placeholder',el.getAttribute('placeholder')||'')
  Array.from(el.childNodes).forEach(n=>{const safe=copy(n);if(safe)out.appendChild(safe)})
  return out
 }
 const container=document.createElement('div')
 Array.from(doc.content.childNodes).forEach(n=>{const safe=copy(n);if(safe)container.appendChild(safe)})
 return {checks:practiceChecks(container),html:'<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'"><style>body{font:16px system-ui;padding:24px;color:#14251b;background:#fff}li{margin:8px 0}input,button{padding:8px;margin:5px}label{display:block}</style></head><body>'+container.innerHTML+'</body></html>'}
}
export function MasteryEditor({initial}:{initial:string}){
 const [code,setCode]=useState(initial||'<h1>TaskHub</h1>\n<!-- Add your own paragraph, list, label, input and button. -->')
 const [rendered,setRendered]=useState(''),[checks,setChecks]=useState<ReturnType<typeof practiceChecks>|null>(null)
 const [previewSource,setPreviewSource]=useState<string|null>(null)
 function run(){const result=preview(code);setRendered(result.html);setChecks(result.checks);setPreviewSource(code)}
 const stale=previewSource!==null&&previewSource!==code
 return <><div className="coding-workbench"><SourceEditor id="code" name="code" value={code} onChange={setCode} filename="index.html" htmlOnly onRun={run}/><section className="preview-panel"><div className="preview-toolbar"><strong>Safe preview</strong><span className={stale?'preview-stale':'muted'}>{stale?'Changed · run again':previewSource!==null?'Up to date':'Not run yet'}</span></div><iframe title="Sanitized HTML preview" sandbox="" className="code-preview" srcDoc={rendered||'<!doctype html><p style="font:16px system-ui;padding:20px">Select Run preview to see your page.</p>'}/></section></div>{checks&&!stale&&<section className="callout" aria-live="polite"><b>Practice checks · {Object.values(checks).filter(Boolean).length}/5</b><ul className="check-results">{Object.entries(checks).map(([k,v])=><li key={k}>{v?'✓':'○'} {k}</li>)}</ul><p>These checks help you improve your visible page. Submit your task and reflection for official server-side marking.</p><DebuggingCoach checks={checks}/></section>}<p className="minorwarning">Preview supports basic HTML only. Scripts, external resources, attributes and interactive behavior are excluded. Work is not saved until you submit; download a copy before leaving.</p></>
}
