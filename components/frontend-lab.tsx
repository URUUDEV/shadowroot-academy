'use client'
import {createElement,useState,type CSSProperties} from 'react'
import {SourceEditor} from './source-editor'
import {LAB_FILE_LIMIT,LAB_NOTE_LIMIT,buildPreviewTree,parseLabCss,styleFor,parseClickRule,bindClick,encodeProject,decodeProject,projectFits,type Project,type PreviewNode,type CssRule,type ClickRule} from '@/lib/frontend-lab'
type Run={nodes:PreviewNode[];rules:CssRule[];issues:string[];click:ClickRule|null;source:string;dropped:number}
const files=[['html','index.html'],['css','style.css'],['js','app.js']] as const
function renderNodes(nodes:PreviewNode[],rules:CssRule[],click:ClickRule|null,changed:boolean,onClick:()=>void,path='root'):React.ReactNode[]{
 return nodes.map((n,i)=>{
  if(n.kind==='text')return n.text
  const key=path+'-'+i,props:Record<string,unknown>={key,style:styleFor(rules,n.tag,n.id,n.classes) as CSSProperties}
  if(n.tag==='input')return createElement('input',{...props,disabled:true,placeholder:n.placeholder,'aria-label':n.placeholder||'Preview input'})
  if(n.tag==='br')return createElement('br',props)
  if(n.tag==='button'){props.type='button';props.disabled=!click||click.buttonId!==n.id;props.onClick=click?.buttonId===n.id?onClick:undefined}
  const content=changed&&click?.targetId===n.id?click.message:renderNodes(n.children,rules,click,changed,onClick,key)
  return createElement(n.tag,props,content)
 })
}
export function FrontendLab({initial}:{initial:string}){
 const [project,setProject]=useState<Project>(()=>decodeProject(initial)),[tab,setTab]=useState<'html'|'css'|'js'>('html'),[run,setRun]=useState<Run|null>(null),[changed,setChanged]=useState(false),[narrow,setNarrow]=useState(false)
 const encoded=encodeProject(project),source=JSON.stringify([project.html,project.css,project.js]),fits=projectFits(project),stale=run!==null&&run.source!==source
 function preview(){
  if(!fits)return
  // Parse only inert template nodes. Build a new allowlisted tree, never attach original markup.
  const template=document.createElement('template');template.innerHTML=project.html
  const tree=buildPreviewTree(template.content.childNodes),css=parseLabCss(project.css),click=bindClick(parseClickRule(project.js),tree.nodes)
  setRun({nodes:tree.nodes,rules:css.rules,issues:css.issues,click,source,dropped:tree.dropped});setChanged(false)
 }
 function downloadNotes(){
  const url=URL.createObjectURL(new Blob([project.notes],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='week-2-test-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <section className="frontend-lab"><h3>Week 2 · Interactive frontend lab</h3><p>Edit the three files, run a safe preview, click your button and record the result. The browser does not execute your JavaScript; it recognizes a single supported click-to-text pattern. Other JavaScript can be tested on your reviewed local files.</p>
 <div className="actions" role="group" aria-label="Project files">{files.map(([type,name])=><button type="button" key={type} className={tab===type?'primary':'outline'} aria-pressed={tab===type} onClick={()=>setTab(type)}>{name}</button>)}</div>
 <div className="coding-workbench"><SourceEditor key={tab} id={'frontend-'+tab} name={'frontend-'+tab} filename={files.find(f=>f[0]===tab)![1]} value={project[tab]} onChange={v=>setProject(old=>({...old,[tab]:v.slice(0,LAB_FILE_LIMIT)}))} onRun={preview} htmlOnly={tab==='html'}/><section className="preview-panel"><div className="preview-toolbar"><strong>Safe interactive preview</strong><span>{stale?'Edited · run again':run?'Ready':'Not run yet'}</span></div><div className="actions frontend-preview-controls"><button type="button" className="outline" aria-pressed={!narrow} onClick={()=>setNarrow(false)}>Wide</button><button type="button" className="outline" aria-pressed={narrow} onClick={()=>setNarrow(true)}>Narrow</button><button type="button" className="outline" disabled={!run||stale} onClick={()=>setChanged(false)}>Reset click</button></div><div className="frontend-preview-frame"><div className="frontend-preview-content" style={{maxWidth:narrow?340:'100%',...(run?styleFor(run.rules,'body'):{} as CSSProperties)}}>{run?renderNodes(run.nodes,run.rules,stale?null:run.click,changed,()=>setChanged(true)):<p>Run preview to see your page.</p>}</div></div></section></div>
 <p className="minorwarning">Each file is limited to {LAB_FILE_LIMIT.toLocaleString()} characters. Combined evidence must fit the existing 25,000-character limit. Download each source file before leaving.</p>
 {run&& !stale&&<div className="callout" role="status"><b>Practice diagnostics</b><ul className="check-results"><li>{run.nodes.length?'✓':'○'} Supported HTML content</li><li>{run.rules.length?'✓':'○'} Supported CSS rules</li><li>{run.click?'✓':'○'} Valid click listener and matching unique IDs</li><li>{changed?'✓':'○'} Click the enabled preview button and observe the change</li></ul>{run.dropped>0&&<p>Unsupported HTML elements were omitted.</p>}{run.issues.map(issue=><p key={issue}>{issue}</p>)}{!run.click&&<p>Use a button with a unique id, a status paragraph with a different id, and the supported click event syntax shown in the lesson.</p>}<p>These are practice diagnostics only; a successful preview is not proof that arbitrary JavaScript or database persistence works.</p></div>}
 <details className="card formsection"><summary>Supported preview syntax</summary><p>HTML: common headings, paragraphs, lists, divs, sections, buttons, labels and disabled inputs. The preview removes unsupported tags and attributes. CSS: body, tag, #id and .class selectors; color, background-color, font-family, font-size, font-weight, text-align, margin, padding, gap, border-radius. Use plain colors and small pixel values. JavaScript: one click listener setting the textContent of a different element with a unique id.</p><pre className="guide-code">{'document.getElementById("myButton").addEventListener("click", () => {\n  document.getElementById("myStatus").textContent = "Changed";\n});'}</pre></details>
 <label htmlFor="frontend-notes">Your expected vs actual test notes</label><textarea id="frontend-notes" name="frontend-notes" value={project.notes} onChange={e=>setProject(old=>({...old,notes:e.target.value}))} required minLength={20} maxLength={LAB_NOTE_LIMIT} placeholder="Expected: … Actual: … Result: … What changed after reset?"/><div className="actions"><button className="outline" type="button" onClick={downloadNotes}>Download test notes</button></div>
 {!fits&&<p role="alert" className="minorwarning">Evidence exceeds the maximum combined size. Shorten the files or notes before submitting.</p>}
 <input type="hidden" name="evidence" value={fits?encoded:''}/><p className="minorwarning">Save the three files and notes locally. For real JavaScript tests, review your own source, link the files in local HTML and open it in your browser. Use fictional data only; never paste secrets.</p></section>
}
