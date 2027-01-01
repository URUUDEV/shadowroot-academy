'use client'
import {useEffect,useState} from 'react'
import {enablePush,disablePush} from '@/app/notifications/actions'
export function PushSettings({publicKey}:{publicKey:string|null}){
 const [supported,setSupported]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[subscribed,setSubscribed]=useState(false)
 useEffect(()=>{const yes='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;setSupported(yes);if(yes)navigator.serviceWorker.getRegistration('/sw.js').then(async r=>setSubscribed(!!(await r?.pushManager.getSubscription()))).catch(()=>{})},[])
 async function enable(){
  if(!publicKey||!supported)return
  setBusy(true);setMessage('')
  try{
   if(await Notification.requestPermission()!=='granted'){setMessage('Permission not granted. Change site notification permissions in your browser if you choose.');return}
   const registration=await navigator.serviceWorker.register('/sw.js',{scope:'/'})
   await navigator.serviceWorker.ready
   const padded=publicKey.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-publicKey.length%4)%4)
   const key=Uint8Array.from(atob(padded),c=>c.charCodeAt(0))
   let sub=await registration.pushManager.getSubscription()
   if(!sub)sub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
   const r=await enablePush(sub.toJSON())
   setMessage(r.message);setSubscribed(r.ok);if(!r.ok)await sub.unsubscribe()
  }catch{setMessage('Unable to enable notifications. Check this browser and device permissions.')}finally{setBusy(false)}
 }
 async function disable(){setBusy(true);try{const registration=await navigator.serviceWorker.getRegistration('/sw.js'),sub=await registration?.pushManager.getSubscription();if(sub){await disablePush(sub.endpoint);await sub.unsubscribe()}setSubscribed(false);setMessage('Notifications disabled on this device.')}catch{setMessage('Could not disable notifications. Revoke site permission in browser settings.')}finally{setBusy(false)}}
 return <section className="card"><div className="sectionhead"><h2>Browser notifications</h2><span className="badge">{subscribed?'Device subscribed':'Optional'}</span></div><p>Receive a generic alert when an announcement or chat message arrives, even when TaskHub is not open, on supported browsers. No message text, names, or class details appear on the lock screen. Use a personal device; disable notifications before signing out on a shared device.</p><div className="actions"><button type="button" className="primary" onClick={enable} disabled={busy||!supported||!publicKey}>{busy?'Please wait…':subscribed?'Re-register / test alert':'Enable notifications'}</button>{subscribed&&<button type="button" className="outline" onClick={disable} disabled={busy}>Disable on this device</button>}</div>{!publicKey?<p className="muted">Push service configuration is pending.</p>:!supported?<p className="muted">This browser does not support web push. On supported iPhones, add TaskHub to your home screen first.</p>:null}{message&&<p role="status" className="notice">{message}</p>}</section>
}
