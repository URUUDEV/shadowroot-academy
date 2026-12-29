type ScheduledClass={starts_at:string,duration:number,status:string}
export function upcomingClasses<T extends ScheduledClass>(classes:readonly T[],now=Date.now()):T[]{
 return classes.filter(c=>{
  const start=Date.parse(c.starts_at)
  return c.status==='scheduled'&&Number.isFinite(start)&&Number.isFinite(c.duration)&&c.duration>0&&start+c.duration*60000>now
 }).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at))
}
export function catClassTime(startsAt:string):string{
 return new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lusaka',weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(startsAt))+' CAT'
}
