export const dynamic='force-dynamic'
import Link from 'next/link'
import {requireUser} from '@/lib/access'
import {redirect} from 'next/navigation'
import {Brand,Notice} from '@/components/shell'
import {MFAManagement} from '@/components/mfa-management'
import {MFA} from '@/components/mfa'
import {logout} from '@/app/actions'
import {factorState,instructorDestination,verifiedInstructorSession,securityPath,type FactorState,type FactorSummary} from '@/lib/mfa-flow'
export default async function Security({searchParams}:{searchParams:Promise<{next?:string;verified?:string}>}){
 const {db,user}=await requireUser(),params=await searchParams,next=instructorDestination(params.next)
 const {data:role,error:roleError}=await db.from('instructors').select('user_id').eq('user_id',user.id).maybeSingle()
 if(!roleError&&!role)redirect('/workspace')
 const {data:claims,error:claimsError}=await db.auth.getClaims()
 const verified=!!role&&!roleError&&verifiedInstructorSession(user.id,claims?.claims,claimsError)
 if(verified&&params.verified==='1')redirect(next)
 let state:FactorState={mode:'unavailable',factors:[]},factors:FactorSummary[]=[]
 if(!roleError&&role&&!claimsError&&claims?.claims?.sub===user.id){
  const {data,error}=await db.auth.mfa.listFactors()
  if(!error&&data){state=factorState(data.all);factors=data.all.map(f=>({id:f.id,factor_type:f.factor_type,status:f.status,friendly_name:f.friendly_name}))}
 }
 return <div className="authshell mfa-shell"><div className="authhero"><Brand/><div className="eyebrow">Instructor security</div><h1>{verified?'Secure session active.':'Verify your identity.'}</h1><p>Admissions, class scheduling and learner records require an authenticated instructor and a verified second factor.</p><div className="mfa-steps"><span className="mfa-step completed">✓ Password verified</span><span className={'mfa-step '+(verified?'completed':'')}>{verified?'✓':'2'} Authenticator verification</span><span className="mfa-step">3 Instructor workspace</span></div></div>
 <div className="stack">{verified?<><div className="card"><h2>Two-factor authentication complete</h2><p>Your current session has been independently verified by the server.</p><Link className="primary" href={next}>Continue to instructor workspace ↗</Link></div>{state.mode!=='unavailable'&&<MFAManagement factors={factors} destination={next}/>}</>:<><MFA state={state} destination={next}/>{params.verified==='1'&&<Notice error text="The secure session was not confirmed. Please retry verification or sign in again."/>}</>}
 <div className="actions"><Link className="outline" href={securityPath(next)}>Refresh security settings</Link><form action={logout}><button className="outline">Sign out</button></form></div></div></div>
}
