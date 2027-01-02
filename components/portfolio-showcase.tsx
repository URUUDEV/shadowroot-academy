'use client'
import React,{useRef,useState} from 'react'
import Link from 'next/link'
import {Icon} from './icon'
import {PortfolioDownload} from './portfolio-download'
import {blankDraft,cleanPortfolioText,exportShowcaseDraft,githubRepository,imageAllowed,MAX_SCREENSHOT_DATA,restoreShowcaseDraft,showcaseProjects,type PortfolioItem,type ShowcaseDraft} from '../lib/portfolio-showcase'

type Feedback={key:string;text:string}
function download(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function safeImage(file:File){
 if(!imageAllowed(file))throw new Error('Choose a PNG or JPEG up to 2 MB.')
 const bitmap=await createImageBitmap(file)
 try{
  if(bitmap.width*bitmap.height>20_000_000)throw new Error('Choose an image below 20 megapixels.')
  const scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Image processing is unavailable.')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
  const data=canvas.toDataURL('image/jpeg',.65)
  if(data.length>MAX_SCREENSHOT_DATA)throw new Error('Image is too detailed. Choose a smaller screenshot.')
  return data
 }finally{bitmap.close()}
}
export function PortfolioShowcase({items,feedback}:{items:PortfolioItem[];feedback:Feedback[]}){
 const [drafts,setDrafts]=useState<Record<string,ShowcaseDraft>>({}),[author,setAuthor]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[approved,setApproved]=useState(false),[uploading,setUploading]=useState<string|null>(null)
 const restoreInput=useRef<HTMLInputElement>(null)
 const get=(key:string)=>drafts[key]||blankDraft
 const change=(key:string,next:Partial<ShowcaseDraft>)=>{setDrafts(old=>({...old,[key]:{...(old[key]||blankDraft),...next}}));setApproved(false)}
 const projects=showcaseProjects(items,drafts),invalidRepo=items.some(i=>get(i.key).selected&&get(i.key).repository.trim()&&!githubRepository(get(i.key).repository))
 const passed=items.filter(i=>i.status==='Mission passed'||i.status==='Assignment passed').length
 async function addImage(key:string,file:File|undefined){
  if(!file||uploading)return
  setUploading(key);setNotice('')
  try{const screenshot=await safeImage(file);change(key,{screenshot});setNotice('Screenshot added locally. It is not uploaded.')}catch(e){setNotice(e instanceof Error?e.message:'Could not read screenshot.')}finally{setUploading(null)}
 }
 async function exportPDF(){
  if(!approved||busy||invalidRepo||!projects.length||uploading)return
  setBusy(true);setNotice('')
  try{
   const [{pdf},{portfolioDocument}]=await Promise.all([import('@react-pdf/renderer'),import('../lib/portfolio-document')])
   const blob=await pdf(portfolioDocument({projects,author:cleanPortfolioText(author,60)})).toBlob()
   download(blob,'Shadowroot_Project_Portfolio.pdf');setNotice('Portfolio PDF prepared. Open it and review each page before sharing.')
  }catch{setNotice('Could not generate the PDF. Try again with fewer projects or smaller screenshots.')}finally{setBusy(false)}
 }
 async function restore(file:File|undefined){
  if(!file)return
  if(file.size>30000){setNotice('Draft exceeds 30 KB.');return}
  try{const data=restoreShowcaseDraft(JSON.parse(await file.text()),items);if(!data){setNotice('This draft does not match your saved project collection.');return}if(!window.confirm('Replace current showcase notes and remove local screenshots?'))return;setDrafts(data);setApproved(false);setNotice('Draft notes restored. Add any screenshots again.')}catch{setNotice('Choose a valid TaskHub showcase draft JSON file.')}
 }
 return <div className="portfolio-builder">
 <div className="portfolio-metrics"><div><Icon name="portfolio"/><small>Saved projects</small><strong>{items.length}</strong></div><div><Icon name="check"/><small>Passed checks</small><strong>{passed}</strong></div><div><Icon name="clipboard"/><small>Selected for PDF</small><strong>{projects.length}</strong></div></div>
 <div className="portfolio-builder-grid"><section className="portfolio-projects"><div className="dash-section-head"><div><h2>Project collection</h2><p>Saved course work appears automatically. Choose projects and add showcase notes.</p></div></div>
 {items.map(item=>{const d=get(item.key),invalid=!!d.repository.trim()&&!githubRepository(d.repository),review=feedback.find(f=>f.key===item.key)
 return <article className="portfolio-project card" key={item.key}><div className="portfolio-project-heading"><span className="dashboard-icon"><Icon name="code" size={23}/></span><div><h3>{item.title}</h3><span className="muted">{item.status}{item.score===null?'':' · '+item.score+'% automatic score'}</span></div><label className="portfolio-check"><input type="checkbox" checked={d.selected} onChange={e=>change(item.key,{selected:e.target.checked})} disabled={busy}/><span>Include</span></label></div>
 <details className="portfolio-evidence"><summary>Private saved evidence and feedback</summary>{item.source&&<pre className="guide-code">{item.source}</pre>}<p className="lesson-text">{item.reflection}</p>{review&&<div className="callout"><strong>Instructor feedback (private)</strong><p className="lesson-text">{review.text}</p></div>}<div className="actions"><PortfolioDownload filename={item.filename} source={item.source} reflection={item.reflection}/><Link className="outline" href={item.href}>Open original work</Link></div></details>
 <fieldset disabled={busy||!d.selected} className="portfolio-fields"><label htmlFor={'summary-'+item.key}>Project summary <small>What problem did you solve?</small></label><textarea id={'summary-'+item.key} value={d.summary} maxLength={360} placeholder="What I built, who it helps and how it works…" onChange={e=>change(item.key,{summary:e.target.value})}/><label htmlFor={'tests-'+item.key}>Test and security notes <small>What did you check?</small></label><textarea id={'tests-'+item.key} value={d.tests} maxLength={360} placeholder="Expected result, actual result, and one security consideration…" onChange={e=>change(item.key,{tests:e.target.value})}/><label htmlFor={'repo-'+item.key}>GitHub repository (optional)</label><input id={'repo-'+item.key} type="url" aria-invalid={invalid} value={d.repository} maxLength={240} placeholder="https://github.com/owner/repository" onChange={e=>change(item.key,{repository:e.target.value})}/>{invalid&&<p className="minorwarning">Use only a GitHub owner/repository URL without tokens or query parameters.</p>}
 <label htmlFor={'image-'+item.key}>Screenshot (optional)</label><input id={'image-'+item.key} type="file" accept="image/png,image/jpeg" disabled={!!uploading} onChange={e=>{const f=e.target.files?.[0];e.target.value='';void addImage(item.key,f)}}/><small className="muted">PNG or JPEG, 2 MB max. Use fictional data; crop out private information.</small>{uploading===item.key&&<p role="status">Preparing screenshot…</p>}{d.screenshot&&<div className="portfolio-screenshot"><img src={d.screenshot} alt="Local project screenshot preview"/><button type="button" className="outline" onClick={()=>change(item.key,{screenshot:null})}>Remove screenshot</button></div>}</fieldset></article>
 })}</section>
 <aside className="portfolio-export"><section className="card portfolio-export-card"><span className="dashboard-icon"><Icon name="download" size={22}/></span><h2>Export showcase</h2><p>One or more selected project pages with your notes, optional repository and screenshot.</p><div className="portfolio-paper"><small>SHADOWROOT ACADEMY</small><strong>Project portfolio</strong><span>{projects.length} selected project{projects.length===1?'':'s'}</span>{projects.slice(0,4).map((p,i)=><div key={i}><Icon name="check" size={14}/>{p.title}</div>)}{projects.length>4&&<span>+ {projects.length-4} more</span>}</div><label htmlFor="portfolio-author">Display name (optional)</label><input id="portfolio-author" value={author} maxLength={60} placeholder="Leave blank for anonymous export" disabled={busy} onChange={e=>{setAuthor(e.target.value);setApproved(false)}}/><p className="minorwarning">No account ID, raw code, saved reflections or private instructor feedback are included. Your own notes, screenshot and repository link will be included. Minors should review with a guardian before sharing.</p><label className="portfolio-check privacy-check"><input type="checkbox" checked={approved} disabled={busy} onChange={e=>setApproved(e.target.checked)}/><span>I reviewed selected notes and images for secrets and personal information.</span></label><button className="primary" type="button" disabled={busy||!approved||invalidRepo||!projects.length||!!uploading} onClick={()=>void exportPDF()}><Icon name="download" size={18}/>{busy?'Preparing PDF…':'Download portfolio PDF'}</button>{invalidRepo&&<p className="minorwarning">Fix invalid repository links in selected projects.</p>}
 <hr/><h3>Continue later</h3><p>Showcase edits stay on this page until you leave. Save a draft file to restore notes later; screenshots and display name are not stored in the draft.</p><button className="outline" disabled={busy} type="button" onClick={()=>download(new Blob([JSON.stringify(exportShowcaseDraft(items,drafts),null,2)],{type:'application/json'}),'Shadowroot_Showcase_Draft.json')}>Save draft file</button><button className="outline" disabled={busy||!!uploading} type="button" onClick={()=>restoreInput.current?.click()}>Restore draft file</button><input ref={restoreInput} type="file" accept=".json,application/json" hidden onChange={e=>{const f=e.target.files?.[0];e.target.value='';void restore(f)}}/>{notice&&<p role="status" className="notice portfolio-notice">{notice}</p>}</section></aside>
 </div></div>
}
