import type {portfolioItems} from './portfolio-report'
export type PortfolioItem=ReturnType<typeof portfolioItems>[number]
export type ShowcaseDraft={selected:boolean;summary:string;tests:string;repository:string;screenshot:string|null}
export type ShowcaseProject={title:string;status:string;score:number|null;summary:string;tests:string;repository:string|null;screenshot:string|null}
export const blankDraft:ShowcaseDraft={selected:true,summary:'',tests:'',repository:'',screenshot:null}
export const MAX_IMAGE_BYTES=2*1024*1024
export const MAX_SCREENSHOT_DATA=500_000
/** Only owner/repository links, no embedded credentials, query, fragments or tracking. Never fetch the URL. */
export function githubRepository(value:string):string|null{
 if(!value.trim()||value.length>240)return null
 const v=value.trim()
 if(!/^https:\/\/github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9_.-]{1,100}\/?$/.test(v))return null
 const parts=v.replace(/\/$/,'').split('/')
 if(parts[4]==='.'||parts[4]==='..')return null
 return v.replace(/\/$/,'')
}
export function imageAllowed(file:{type:string;size:number}){
 return (file.type==='image/png'||file.type==='image/jpeg')&&file.size>0&&file.size<=MAX_IMAGE_BYTES
}
export function cleanPortfolioText(value:string,max:number){
 return value.replace(/[\x00-\x1f\x7f-\x9f]/g,c=>c==='\n'?'\n':' ').replace(/\s+/g,' ').trim().slice(0,max)
}
export function safeScreenshot(value:string|null):string|null{
 return value&&value.length<=MAX_SCREENSHOT_DATA&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)?value:null
}
export function showcaseProjects(items:readonly PortfolioItem[],drafts:Readonly<Record<string,ShowcaseDraft>>):ShowcaseProject[]{
 return items.flatMap(item=>{
  const d=drafts[item.key]||blankDraft
  if(!d.selected)return []
  return [{title:item.title,status:item.status,score:item.score,summary:cleanPortfolioText(d.summary,360),tests:cleanPortfolioText(d.tests,360),repository:githubRepository(d.repository),screenshot:safeScreenshot(d.screenshot)}]
 })
}
/** Offline draft carries only learner-authored notes and choices, never official records, screenshots or private feedback. */
export function exportShowcaseDraft(items:readonly PortfolioItem[],drafts:Readonly<Record<string,ShowcaseDraft>>){
 return {version:1,projects:items.map(i=>{const d=drafts[i.key]||blankDraft;return {key:i.key,selected:d.selected,summary:cleanPortfolioText(d.summary,360),tests:cleanPortfolioText(d.tests,360),repository:githubRepository(d.repository)||''}})}
}
export function restoreShowcaseDraft(value:unknown,items:readonly PortfolioItem[]):Record<string,ShowcaseDraft>|null{
 if(!value||typeof value!=='object'||!('version' in value)||value.version!==1||!('projects' in value)||!Array.isArray(value.projects)||value.projects.length>9)return null
 const allowed=new Set(items.map(i=>i.key)),drafts:Record<string,ShowcaseDraft>=Object.create(null)
 for(const p of value.projects){
  if(!p||typeof p!=='object'||typeof p.key!=='string'||!allowed.has(p.key)||Object.hasOwn(drafts,p.key)||typeof p.selected!=='boolean'||typeof p.summary!=='string'||typeof p.tests!=='string'||typeof p.repository!=='string'||p.summary.length>360||p.tests.length>360||(p.repository!==''&&!githubRepository(p.repository)))return null
  drafts[p.key]={selected:p.selected,summary:cleanPortfolioText(p.summary,360),tests:cleanPortfolioText(p.tests,360),repository:githubRepository(p.repository)||'',screenshot:null}
 }
 return drafts
}
