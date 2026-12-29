export const MAX_SOURCE_LENGTH=25000
const sourceExtensions=['html','htm','css','js','ts','jsx','tsx','json','sql','py','md','txt']
export function fileAllowed(name:string,bytes:number,extensions=sourceExtensions){
 const ext=name.split('.').pop()?.toLowerCase()
 return Number.isFinite(bytes)&&bytes>=0&&bytes<=MAX_SOURCE_LENGTH&&!!ext&&extensions.includes(ext)&&name.includes('.')
}
export function codeStats(source:string){return {lines:source.split('\n').length,characters:source.length}}
