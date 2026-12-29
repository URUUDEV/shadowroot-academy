'use client'
import {useRef,useState} from 'react'
import {codeStats,fileAllowed,MAX_SOURCE_LENGTH} from '@/lib/editor-tools'
export function SourceEditor({id,name,value,onChange,filename='project-evidence.txt',htmlOnly=false,minLength=0,onRun,readOnly=false}:{id:string,name:string,value:string,onChange:(code:string)=>void,filename?:string,htmlOnly?:boolean,minLength?:number,onRun?:()=>void,readOnly?:boolean}){
 const upload=useRef<HTMLInputElement>(null),gutter=useRef<HTMLPreElement>(null),field=useRef<HTMLTextAreaElement>(null)
 const [notice,setNotice]=useState('')
 const stats=codeStats(value)
 async function importFile(file:File|undefined){
  if(!file)return
  if(!fileAllowed(file.name,file.size,htmlOnly?['html','htm']:undefined)){setNotice('Choose an allowed source text file of at most 25 KB.');return}
  try{
   const code=await file.text()
   if(code.includes('\u0000')||code.length>MAX_SOURCE_LENGTH){setNotice('File is not supported text or exceeds the submission limit.');return}
   if(value.trim()&&value!==code&&!window.confirm('Replace the current editor text with this file?'))return
   onChange(code);setNotice('Imported locally. Submit your work to save it to TaskHub.');field.current?.focus()
  }catch{setNotice('Could not read the file. Try copying its text instead.')}
 }
 function download(){
  const url=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <section className="source-editor">
 <div className="source-toolbar"><div className="source-file"><span aria-hidden="true" className="source-dot"/> <label htmlFor={id}>{filename}</label></div><div className="source-tools">{!readOnly&&<><button type="button" className="outline" onClick={()=>upload.current?.click()}>Import file</button><input ref={upload} type="file" hidden accept={htmlOnly?'.html,.htm':'.html,.htm,.css,.js,.ts,.jsx,.tsx,.json,.sql,.py,.md,.txt'} onChange={e=>{const f=e.target.files?.[0];e.target.value='';void importFile(f)}}/></>}<button type="button" className="outline" onClick={download}>Download</button>{onRun&&<button type="button" className="primary" onClick={onRun}>Run preview</button>}</div></div>
 <div className="source-body"><pre aria-hidden="true" ref={gutter} className="source-gutter">{Array.from({length:Math.min(stats.lines,MAX_SOURCE_LENGTH+1)},(_,i)=>i+1).join('\n')}</pre><textarea ref={field} name={name} id={id} aria-label={filename+' source code'} value={value} onChange={e=>{onChange(e.target.value);setNotice('')}} onScroll={e=>{if(gutter.current)gutter.current.scrollTop=e.currentTarget.scrollTop}} onKeyDown={e=>{if(onRun&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();onRun()}}} wrap="off" spellCheck={false} autoCapitalize="off" autoCorrect="off" maxLength={MAX_SOURCE_LENGTH} minLength={minLength} required={minLength>0} readOnly={readOnly}/></div>
 <div className="source-status"><span>{stats.lines} lines · {stats.characters.toLocaleString('en-US')} / {MAX_SOURCE_LENGTH.toLocaleString('en-US')} characters</span><span>{htmlOnly?'HTML':'Source / evidence'}{onRun?' · Ctrl/⌘ + Enter to preview':''}</span></div>
 {notice&&<p className="source-notice" role="status">{notice}</p>}
 </section>
}
export function EvidenceEditor({initial}:{initial:string}){
 const [value,setValue]=useState(initial)
 return <><SourceEditor id="evidence" name="evidence" filename="project-evidence.txt" value={value} onChange={setValue} minLength={40}/><p className="minorwarning">Import or paste one source file, or combine short snippets with filenames and test notes. This is a text-only evidence workspace — it does not execute CSS, JavaScript, Python or SQL. Download a copy before leaving; submit to save officially.</p></>
}
