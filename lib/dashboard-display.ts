/** Display data only: existing database permissions, completion and class release rules are unchanged. */
export function progressPercent(value:number|null,total:number):number|null{
 if(value===null||!Number.isFinite(value)||!Number.isFinite(total)||total<=0)return null
 return Math.round(Math.max(0,Math.min(value,total))/total*100)
}
export function classDateParts(startsAt:string){
 const date=new Date(startsAt)
 if(!Number.isFinite(date.getTime()))return null
 const format=(options:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat('en-GB',{...options,timeZone:'Africa/Lusaka'}).format(date)
 return {day:format({day:'2-digit'}),month:format({month:'short'}),weekday:format({weekday:'long'}),time:format({hour:'2-digit',minute:'2-digit',hourCycle:'h23'})+' CAT'}
}
export function sessionInProgress(startsAt:string,duration:number,now=Date.now()){
 const start=Date.parse(startsAt)
 return Number.isFinite(start)&&Number.isFinite(duration)&&duration>0&&now>=start&&now<start+duration*60000
}
