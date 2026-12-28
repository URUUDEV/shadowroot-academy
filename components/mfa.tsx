'use client'
import {createBrowserClient} from '@supabase/ssr'
import {useState,useEffect,useMemo} from 'react'
export function MFA(){
 const db=useMemo(()=>createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!),[])
 const [factor,setFactor]=useState(''),[qr,setQr]=useState(''),[secret,setSecret]=useState(''),[message,setMessage]=useState(''),[code,setCode]=useState(''),[busy,setBusy]=useState(false)
 useEffect(()=>{db.auth.mfa.listFactors().then(({data,error})=>{if(error)setMessage('Unable to load MFA settings.');else if(data?.totp?.length)setFactor(data.totp[0].id)})},[db])
 async function enroll(){setBusy(true);try{const {data,error}=await db.auth.mfa.enroll({factorType:'totp',friendlyName:'TaskHub instructor'});if(error||!data){setMessage('Unable to enroll. If a pending factor exists, remove it in account settings first.');return}setFactor(data.id);setQr(data.totp.qr_code);setSecret(data.totp.secret);setMessage('Scan the code in your authenticator app and enter the six-digit code.')}finally{setBusy(false)}}
 async function verify(){setBusy(true);try{const {error}=await db.auth.mfa.challengeAndVerify({factorId:factor,code});if(error){setMessage('Verification failed. Check your code and try again.');return}window.location.assign('/instructor')}finally{setBusy(false)}}
 return <div className="card"><h2>Authenticator verification</h2>{message&&<div className="notice" role="status">{message}</div>}{!factor?<button className="primary" disabled={busy} onClick={enroll}>Set up authenticator</button>:<>{qr&&<><img src={qr} alt="Authenticator enrollment QR code" width={210} height={210}/><p>Manual key (keep private): <code>{secret}</code></p></>}<label htmlFor="totp">Six-digit authenticator code</label><input className="input" id="totp" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code"/><button className="primary" style={{marginTop:16}} disabled={busy||code.length!==6} onClick={verify}>Verify</button></>}</div>
}
