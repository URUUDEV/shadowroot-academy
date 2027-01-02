export const LAB_FILE_LIMIT=7000
export const LAB_NOTE_LIMIT=2000
export const LAB_TAGS=['h1','h2','h3','p','ul','ol','li','label','input','button','div','section','main','header','footer','strong','em','br','span'] as const
export type LabTag=typeof LAB_TAGS[number]
const allowed=new Set<string>(LAB_TAGS)
const identifiers=/^[A-Za-z][A-Za-z0-9_-]{0,63}$/
type NodeLike={nodeType:number;textContent:string|null;localName?:string;getAttribute?:(name:string)=>string|null;childNodes:ArrayLike<NodeLike>}
export type PreviewNode={kind:'text';text:string}|{kind:'element';tag:LabTag;id:string;classes:string[];placeholder:string;children:PreviewNode[]}
export type Project={html:string;css:string;js:string;notes:string}
export const starterProject:Project={
 html:'<h1>My task board</h1>\n<p>Describe your fictional club here.</p>\n<!-- Add a task list, status paragraph and button. -->',
 css:'/* Try styling one element at a time. */\nbody { font-family: system-ui; }',
 js:'// Add an event listener in the supported format.\n',
 notes:''
}
export function buildPreviewTree(nodes:ArrayLike<NodeLike>){
 let count=0,dropped=0
 function walk(list:ArrayLike<NodeLike>,depth:number):PreviewNode[]{
  if(depth>20){dropped++;return []}
  const result:PreviewNode[]=[]
  for(let i=0;i<list.length;i++){
   if(++count>350){dropped++;break}
   const n=list[i]
   if(n.nodeType===3){result.push({kind:'text',text:(n.textContent||'').slice(0,7000)});continue}
   if(n.nodeType!==1)continue
   const tag=n.localName||''
   if(!allowed.has(tag)){dropped++;continue}
   const attr=(name:string)=>n.getAttribute?.(name)||''
   result.push({kind:'element',tag:tag as LabTag,id:identifiers.test(attr('id'))?attr('id'):'',classes:attr('class').split(/\s+/).filter(v=>identifiers.test(v)).slice(0,8),placeholder:tag==='input'?attr('placeholder').slice(0,100):'',children:walk(n.childNodes,depth+1)})
  }
  return result
 }
 return {nodes:walk(nodes,0),dropped}
}
export function elementList(nodes:PreviewNode[]):Extract<PreviewNode,{kind:'element'}>[]{
 return nodes.flatMap(n=>n.kind==='element'?[n,...elementList(n.children)]:[])
}
export type CssRule={selector:string;style:Record<string,string|number>;specificity:number}
const simpleSelector=/^(?:body|[a-z][a-z0-9]*|[.#][A-Za-z][A-Za-z0-9_-]{0,63})$/
const colors=/^(?:#[0-9a-f]{3}|#[0-9a-f]{6}|white|black|red|blue|green|navy|teal|gray|grey|orange|purple|yellow|transparent)$/i
function supportedStyle(prop:string,value:string):[string,string|number]|null{
 const v=value.trim().toLowerCase()
 if(['color','background','background-color'].includes(prop)&&colors.test(v))return [prop==='color'?'color':'backgroundColor',v]
 if(['padding','margin','border-radius','font-size','gap'].includes(prop)){
  const m=/^(\d{1,2})(px)?$/.exec(v)
  if(m&&Number(m[1])<=64&&(m[2]||m[1]==='0'))return [prop.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),Number(m[1])]
 }
 if(prop==='font-family'&&['system-ui','sans-serif','serif','monospace'].includes(v))return ['fontFamily',v]
 if(prop==='font-weight'&&['normal','bold','400','500','600','700'].includes(v))return ['fontWeight',v]
 if(prop==='text-align'&&['left','center','right'].includes(v))return ['textAlign',v]
 return null
}
export function parseLabCss(source:string){
 const clean=source.replace(/\/\*[\s\S]*?\*\//g,'').trim()
 const rules:CssRule[]=[],issues:string[]=[]
 const matcher=/([^{}]+)\{([^{}]*)\}/g
 let end=0
 for(const m of clean.matchAll(matcher)){
  if(clean.slice(end,m.index).trim())issues.push('Unsupported CSS syntax.')
  end=(m.index||0)+m[0].length
  const selector=m[1].trim()
  if(!simpleSelector.test(selector)||(!selector.startsWith('#')&&!selector.startsWith('.')&&selector!=='body'&&!allowed.has(selector))){issues.push('Unsupported selector: use body, one tag, #id, or .class.');continue}
  const style:Record<string,string|number>={}
  for(const d of m[2].split(';')){
   if(!d.trim())continue
   const parts=d.split(':');const pair=parts.length===2?supportedStyle(parts[0].trim().toLowerCase(),parts[1]):null
   if(!pair){issues.push('Unsupported CSS declaration. Use the supported property list.');continue}
   style[pair[0]]=pair[1]
  }
  if(Object.keys(style).length)rules.push({selector,style,specificity:selector.startsWith('#')?100:selector.startsWith('.')?10:1})
 }
 if(clean.slice(end).trim())issues.push('Incomplete or unsupported CSS rule.')
 return {rules:rules.sort((a,b)=>a.specificity-b.specificity).slice(0,80),issues:[...new Set(issues)]}
}
export function styleFor(rules:CssRule[],tag:string,id='',classes:string[]=[]){
 return Object.assign({},...rules.filter(r=>r.selector===tag||r.selector.startsWith('#')&&r.selector.slice(1)===id||r.selector.startsWith('.')&&classes.includes(r.selector.slice(1))).map(r=>r.style)) as Record<string,string|number>
}
export type ClickRule={buttonId:string;targetId:string;message:string}
// A deliberately tiny JavaScript grammar. Source is never executed, evaluated or injected.
export function parseClickRule(source:string):ClickRule|null{
 const code=source.replace(/^\s*\/\/[^\n]*$/gm,'').trim()
 const match=/^document\.getElementById\(\s*(['"])([A-Za-z][A-Za-z0-9_-]{0,63})\1\s*\)\.addEventListener\(\s*(['"])click\3\s*,\s*\(\s*\)\s*=>\s*\{\s*document\.getElementById\(\s*(['"])([A-Za-z][A-Za-z0-9_-]{0,63})\4\s*\)\.textContent\s*=\s*(['"])([^'"\r\n]{1,120})\6\s*;?\s*\}\s*\)\s*;?$/.exec(code)
 if(!match)return null
 return {buttonId:match[2],targetId:match[5],message:match[7]}
}
export function bindClick(rule:ClickRule|null,nodes:PreviewNode[]){
 if(!rule)return null
 const items=elementList(nodes),buttons=items.filter(n=>n.id===rule.buttonId),targets=items.filter(n=>n.id===rule.targetId)
 return buttons.length===1&&buttons[0].tag==='button'&&targets.length===1&&['p','span','div','h2','h3'].includes(targets[0].tag)&&rule.buttonId!==rule.targetId?rule:null
}
export function encodeProject(p:Project){return JSON.stringify({version:1,...p})}
export function parseProject(raw:string):Project|null{
 try{const x=JSON.parse(raw);if(x.version===1&&['html','css','js','notes'].every(k=>typeof x[k]==='string')){const p={html:x.html,css:x.css,js:x.js,notes:x.notes};return projectFits(p)?p:null}}catch{}
 return null
}
export function decodeProject(raw:string):Project{
 return parseProject(raw)||{...starterProject,notes:raw.slice(0,LAB_NOTE_LIMIT)}
}
export function projectFits(p:Project){return [p.html,p.css,p.js].every(s=>s.length<=LAB_FILE_LIMIT)&&p.notes.length<=LAB_NOTE_LIMIT&&encodeProject(p).length<=25000}
