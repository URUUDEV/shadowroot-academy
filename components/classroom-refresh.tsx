'use client'
import {useEffect} from 'react'
import {useRouter} from 'next/navigation'
export function ClassroomRefresh({enabled}:{enabled:boolean}){
 const router=useRouter()
 useEffect(()=>{
  if(!enabled)return
  const refresh=()=>{if(document.visibilityState==='visible')router.refresh()}
  const timer=window.setInterval(refresh,10000)
  const onVisible=()=>{if(document.visibilityState==='visible')refresh()}
  document.addEventListener('visibilitychange',onVisible)
  return()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',onVisible)}
 },[enabled,router])
 return <div className="actions"><small className="muted">{enabled?'Updates about every 10 seconds while this tab is visible.':'Auto-refresh off outside the session window.'}</small><button className="outline" type="button" onClick={()=>router.refresh()}>Refresh</button></div>
}
