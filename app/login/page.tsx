export const dynamic = 'force-dynamic'
import {Brand,Notice} from '@/components/shell'
import {login,signup,resendConfirmation,googleLogin} from '@/app/actions'
import {configured,googleProviderEnabled} from '@/lib/supabase/server'
import Link from 'next/link'

const messages:Record<string,string>={
 'google-unavailable':'Google sign-in is not configured or temporarily unavailable. You can use email instead.',
 setup:'Authentication is not configured. Contact the academy for help.',
 invalid:'Use a valid email and a password between 12 and 128 characters.',
 'invalid-login':'Enter your email and existing password.',
 'invalid-signup':'Choose a student programme, enter a valid email and create a password between 12 and 128 characters.',
 'invalid-email':'Enter a valid email address.',
 failed:'Unable to complete authentication. Check your details and email verification.',
 'signin-failed':'Unable to sign in. Check your email and password, or confirm your email first.',
 'email-unconfirmed':'Confirm your email before signing in. Request a new confirmation email if needed.',
 'auth-unavailable':'Authentication is temporarily unavailable. Please try again later.',
 'rate-limited':'Too many sign-in attempts. Wait before trying again.',
 verify:'Check your inbox and spam folder for the confirmation email. Open its link to complete your registration.',
 resent:'If this address belongs to an unconfirmed account, a new confirmation email has been requested. Check your inbox and spam folder.',
 'confirmation-failed':'The confirmation link is invalid, expired, already used or incomplete. Try signing in, or request a fresh link.',
 'signup-email-restricted':'The email provider currently restricts sending to this address. Contact the academy.',
 'signup-rate-limited':'Too many registration attempts or verification emails. Wait before trying again.',
 'signup-unavailable':'Registration or email delivery is temporarily unavailable. Contact the academy.',
 'signup-password':'Choose a stronger password with at least 12 characters and try again.',
 'signup-failed':'Unable to create account. Check your details. If you already registered, sign in or request a new confirmation email.'
}
export default async function Login({searchParams}:{searchParams:Promise<{message?:string,mode?:string,intent?:string}>}){
 const {message,mode,intent}=await searchParams
 const view=mode==='signup'?'signup':mode==='verify'?'verify':'login'
 const ready=configured(),googleEnabled=await googleProviderEnabled()
 return <div className="authshell"><div className="authhero"><Brand/><div className="eyebrow">Secure academy access</div><h1>Your journey starts here.</h1><p>Register, verify your email and submit your application. Once approved, access your assigned learning workspace.</p><Link className="outline" href="/demo/index.html">Explore the practice demo</Link></div><section className="card authcard">
 <div className="workspace-tabs" aria-label="Authentication options"><Link className={view==='login'?'soft':'outline'} href="/login">Sign in</Link><Link className={view==='signup'?'soft':'outline'} href="/login?mode=signup">Create account</Link></div>
 <h2>{view==='signup'?'Create your account':view==='verify'?'Verify your email':'Sign in to TaskHub'}</h2>
 {!ready&&<Notice error text={messages.setup}/>} {message&&(message!=='setup'||ready)&&<Notice text={messages[message]||'Please try again.'} error={!['verify','resent'].includes(message)}/>}
 {view!=='verify'&&<form action={googleLogin}><input type="hidden" name="flow" value={view==='signup'&&(intent==='free'||intent==='private')?intent:'student'}/><button className="outline full" disabled={!googleEnabled}>{googleEnabled?'Continue with Google':'Google sign-in · setup pending'}</button><p className="minorwarning" style={{textAlign:'center'}}>or continue with email</p></form>}
 {view==='verify'?<><p>Enter your registration email to request another confirmation link. Wait before retrying if an email has just been sent.</p><form action={resendConfirmation}><label htmlFor="email">Email address</label><input className="input" id="email" name="email" type="email" required autoComplete="email" maxLength={254}/><button className="primary full" style={{marginTop:18}} disabled={!ready}>Resend confirmation email</button></form><p className="formsection">Already confirmed? <Link className="linktext" href="/login">Sign in</Link></p></>:<form action={view==='signup'?signup:login}>{view==='signup'&&<fieldset className="signup-choices"><legend>Choose your student programme</legend>{[{value:'free',title:'Student · Free cohort',text:'Group lessons and practical tasks (10 seats).'}, {value:'private',title:'Student · Private mentorship',text:'Individual sessions and separate learning workspace.'}].map(choice=><label className="choice mastery-choice account-choice" key={choice.value}><input type="radio" name="intent" value={choice.value} defaultChecked={intent===choice.value} required/><span><strong>{choice.title}</strong><small>{choice.text}</small></span></label>)}</fieldset>}<label htmlFor="email">Email address</label><input className="input" id="email" name="email" type="email" required autoComplete="email" maxLength={254}/><label htmlFor="password">{view==='signup'?'Create password (12+ characters)':'Password'}</label><input className="input" id="password" name="password" type="password" required minLength={view==='signup'?12:1} maxLength={128} autoComplete={view==='signup'?'new-password':'current-password'}/><button className="primary full" style={{marginTop:18}} disabled={!ready}>{view==='signup'?'Create account':'Sign in'}</button></form>}
 {view!=='verify'&&<div className="formsection"><Link className="linktext" href="/login?mode=verify">Need a new verification email?</Link></div>}
 <p style={{marginTop:20}}><Link className="linktext" href="/staff/register">Instructor access · by invitation only</Link></p><p>For minors, use a guardian-approved approach to account creation and email access.</p></section></div>
}
