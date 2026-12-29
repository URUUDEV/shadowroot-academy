export const dynamic='force-dynamic'
import Link from 'next/link'
import {redirect} from 'next/navigation'
import {Brand,Notice} from '@/components/shell'
import {acceptStaffInvitation,googleLogin,staffIdentity,logout,resendConfirmation} from '@/app/actions'
import {configured,supabase,googleProviderEnabled} from '@/lib/supabase/server'
const messages:Record<string,string>={
 'not-approved':'An active invitation for this verified email was not found. Contact the Academy owner.',
 'resent':'If the address belongs to an unconfirmed identity, a new confirmation email has been requested.',
 'verify':'Check your inbox and verify your email, then return here to accept your invitation.',
 'confirmation-failed':'Email verification could not be completed. Sign in again or request a new confirmation email.',
 'google-unavailable':'Google sign-in is not configured or temporarily unavailable. Use email instead.',
 'invalid':'Enter a valid email and password. New passwords require at least 12 characters.',
 'email-unconfirmed':'Verify your email before continuing.',
 'signin-failed':'Sign-in failed. Check your email and password.',
 'signup-failed':'Unable to create the account. If it already exists, sign in instead.',
 'signup-email-restricted':'Your current email provider restricts verification messages. Contact the Academy owner.',
 'signup-rate-limited':'Too many requests. Wait before retrying.',
 'setup':'Authentication is not configured.',
}
export default async function StaffRegister({searchParams}:{searchParams:Promise<{message?:string,mode?:string}>}){
 const {message,mode}=await searchParams
 const ready=configured(),googleEnabled=await googleProviderEnabled()
 const db=ready?await supabase():null
 const user=db?(await db.auth.getUser()).data.user:null
 if(user&&db){const {data:role}=await db.from('instructors').select('user_id').eq('user_id',user.id).maybeSingle();if(role)redirect('/security')}
 const signingUp=mode==='signup',verifying=mode==='verify'
 return <div className="authshell"><div className="authhero"><Brand/><div className="eyebrow">Instructor access · by invitation only</div><h1>Welcome to the instructor studio.</h1><p>Use the exact email approved by the Academy owner. Identity verification, a valid invitation and an authenticator are required before instructor access is available.</p><div className="mfa-steps"><span className={'mfa-step '+(user?'completed':'')}>1 Verify identity</span><span className="mfa-step">2 Accept approved invitation</span><span className="mfa-step">3 Set up MFA</span></div></div>
 <section className="card authcard"><h2>{user?'Accept your invitation':'Verify your instructor identity'}</h2>{message&&<Notice text={messages[message]||'Unable to complete this step. Try again.'} error={!['verify','resent'].includes(message)}/>}
 {user?<><p>Signed in as <strong>{user.email}</strong>.</p><p>Your owner-approved invitation must match this verified email exactly. No role is assigned by creating an account.</p><form action={acceptStaffInvitation}><button className="primary full">Accept invitation</button></form><form action={logout}><button className="outline full" style={{marginTop:12}}>Use another account</button></form></>:verifying?<><p>Request another confirmation for the email approved by the owner.</p><form action={resendConfirmation}><input type="hidden" name="flow" value="staff"/><label htmlFor="email">Approved email address</label><input className="input" type="email" id="email" name="email" required maxLength={254}/><button className="primary full" style={{marginTop:18}}>Resend confirmation</button></form><Link className="linktext" href="/staff/register">Back to instructor sign-in</Link></>:<>
 <form action={googleLogin}><input type="hidden" name="flow" value="staff"/><button className="primary full" disabled={!googleEnabled}>{googleEnabled?'Continue with Google':'Google sign-in · setup pending'}</button></form><p className="minorwarning" style={{textAlign:'center'}}>or use email</p>
 <div className="workspace-tabs"><Link className={!signingUp?'soft':'outline'} href="/staff/register">Sign in</Link><Link className={signingUp?'soft':'outline'} href="/staff/register?mode=signup">Create identity</Link></div>
 <form action={staffIdentity}><input type="hidden" name="mode" value={signingUp?'signup':'login'}/><label htmlFor="email">Approved email address</label><input className="input" type="email" id="email" name="email" autoComplete="email" required maxLength={254}/><label htmlFor="password">{signingUp?'New password (12+ characters)':'Password'}</label><input className="input" type="password" id="password" name="password" autoComplete={signingUp?'new-password':'current-password'} required minLength={signingUp?12:1} maxLength={128}/><button className="outline full" style={{marginTop:18}} disabled={!ready}>{signingUp?'Create identity':'Sign in'}</button></form><p><Link className="linktext" href="/staff/register?mode=verify">Request a new email confirmation</Link></p></>}
 <p className="minorwarning">Creating an identity does not create an instructor role. Only an approved, unexpired invitation can activate staff access, and MFA remains mandatory.</p><Link href="/login" className="linktext">Student sign-in ↗</Link></section></div>
}
