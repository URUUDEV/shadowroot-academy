'use client'
import {useMemo,useRef,useState} from 'react'
import {browserAuth} from '@/lib/supabase/browser'
import {startBackupFactor,retireFactor,discardPendingFactor,verifyFactor,securityPath,type FactorSummary} from '@/lib/mfa-flow'
export function MFAManagement({factors,destination}:{factors:FactorSummary[];destination:string}){
 const auth=useMemo(()=>browserAuth(),[]),lock=useRef(false)
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[qr,setQr]=useState(''),[secret,setSecret]=useState(''),[id,setId]=useState(''),[code,setCode]=useState(''),[manual,setManual]=useState(false)
 const verified=factors.filter(f=>f.factor_type==='totp'&&f.status==='verified'),pending=factors.filter(f=>f.factor_type==='totp'&&f.status==='unverified')
 async function run(fn:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setMessage('');try{await fn()}catch{setMessage('Unable to complete the request. Refresh security settings.')}finally{lock.current=false;setBusy(false)}}
 const refresh=()=>window.location.assign(securityPath(destination))
 const start=()=>run(async()=>{const r=await startBackupFactor(auth.provider,await auth.verified());if(!r.ok){setMessage(r.message);return}setId(r.id);setQr(r.qr);setSecret(r.secret);setCode('')})
 const verify=()=>run(async()=>{const r=await verifyFactor(auth.provider,id,code);setCode('');if(!r.ok){setMessage(r.message);return}setQr('');setSecret('');refresh()})
 const retire=(factor:string)=>run(async()=>{if(!confirm('Remove this authenticator? Keep your verified replacement available.'))return;const r=await retireFactor(auth.provider,factor,await auth.verified());if(!r.ok){setMessage(r.message);return}await auth.refresh();refresh()})
 const discard=(factor:string)=>run(async()=>{if(!confirm('Discard this unfinished authenticator setup?'))return;const r=await discardPendingFactor(auth.provider,factor);if(!r.ok){setMessage(r.message);return}refresh()})
 return <section className="card mfa-card"><h2>Manage and renew MFA</h2><p>Add and verify a replacement before removing an old authenticator. Keep a backup on a separate trusted device. The Academy does not provide password-only recovery.</p>{message&&<div className="notice error" role="alert">{message}</div>}
 {verified.map(f=><div className="workspace-task" key={f.id}><span>{f.friendly_name||'Authenticator'}<small className="muted" style={{display:'block'}}>Verified</small></span><button className="outline danger" disabled={busy||verified.length<2||!!qr} onClick={()=>retire(f.id)}>Retire</button></div>)}
 {pending.map(f=><div className="workspace-task" key={f.id}><span>{f.friendly_name||'Pending setup'}<small className="muted" style={{display:'block'}}>Unfinished</small></span><button className="outline" disabled={busy||!!qr} onClick={()=>{setId(f.id);setCode('');setQr('resume')}}>Resume</button><button className="outline danger" disabled={busy||!!qr} onClick={()=>discard(f.id)}>Discard</button></div>)}
 {!qr&&<div className="actions"><button className="primary" disabled={busy||pending.length>0} onClick={start}>{busy?'Preparing…':'Add replacement or backup'}</button></div>}
 {qr&&<>{qr!=='resume'&&<><div className="mfa-qr"><img src={qr} alt="Replacement authenticator enrollment QR" width={210} height={210}/></div><button type="button" className="outline" onClick={()=>setManual(s=>!s)}>{manual?'Hide key':'Show manual setup key'}</button>{manual&&<p className="mfa-secret"><code>{secret}</code></p>}</>}<form onSubmit={e=>{e.preventDefault();if(code.length===6)void verify()}}><label htmlFor="replacement-code">Code from the new authenticator</label><input id="replacement-code" className="input mfa-code" value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,'').slice(0,6))} autoComplete="one-time-code" inputMode="numeric" maxLength={6} required disabled={busy}/><div className="actions"><button className="primary" disabled={busy||code.length!==6}>Verify replacement</button><button type="button" className="outline danger" disabled={busy} onClick={()=>discard(id)}>Restart setup</button></div></form></>}
 </section>
}
