export type LaunchClass={starts_at:string;programme:string;status:string;title:string}
export function launchClassStatus(classes:LaunchClass[]){
 const day=(value:string)=>{const t=new Date(value).getTime();return Number.isFinite(t)?new Date(t+2*60*60*1000).toISOString().slice(0,10):''}
 const scheduled=classes.filter(c=>c.programme==='free'&&c.status==='scheduled').sort((a,b)=>a.starts_at.localeCompare(b.starts_at))
 return {orientation:scheduled.find(c=>day(c.starts_at)==='2026-12-31')??null,firstLesson:scheduled.find(c=>day(c.starts_at)==='2027-01-04')??null}
}
