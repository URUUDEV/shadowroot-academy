/** Pure MFA flow policy + narrow adapter used by server actions and regression tests. */
export type FactorSummary={id:string;factor_type:string;status:string;friendly_name?:string|null}
export type FactorChoice={id:string;name:string}
export type FactorState={mode:'setup'|'pending'|'challenge'|'unsupported'|'unavailable';factors:FactorChoice[]}
type Failure={code?:string;status?:number}
type ProviderResult<T>={data:T|null;error:Failure|null}
type Result={ok:true}|{ok:false;message:string}
export type EnrollmentResult={ok:true;id:string;qr:string;secret:string}|{ok:false;message:string}
export interface MfaProvider{
 listFactors():Promise<ProviderResult<{all:FactorSummary[]}>>
 enroll(params:{factorType:'totp';friendlyName:string;issuer:string}):Promise<ProviderResult<{id:string;totp:{qr_code:string;secret:string}}>>
 challengeAndVerify(params:{factorId:string;code:string}):Promise<{error:Failure|null}>
 unenroll(params:{factorId:string}):Promise<{error:Failure|null}>
}
const choice=(f:FactorSummary):FactorChoice=>({id:f.id,name:f.friendly_name?.trim()||'Authenticator'})
export function factorState(all:FactorSummary[]):FactorState{
 const verified=all.filter(f=>f.status==='verified')
 const totp=verified.filter(f=>f.factor_type==='totp')
 if(totp.length)return {mode:'challenge',factors:totp.map(choice)}
 if(verified.length)return {mode:'unsupported',factors:[]}
 const pending=all.filter(f=>f.factor_type==='totp'&&f.status==='unverified')
 return pending.length?{mode:'pending',factors:pending.map(choice)}:{mode:'setup',factors:[]}
}
export function canDiscardPending(all:FactorSummary[],id:string){return all.some(f=>f.id===id&&f.factor_type==='totp'&&f.status==='unverified')}
export function canVerifyFactor(all:FactorSummary[],id:string){return all.some(f=>f.id===id&&f.factor_type==='totp'&&['verified','unverified'].includes(f.status))}
export const validTotp=(code:string)=>/^[0-9]{6}$/.test(code)
export function mfaError(error:Failure){
 if(error.status===429||error.code==='over_request_rate_limit')return 'Too many attempts. Please wait before trying again.'
 if(error.code==='mfa_verification_failed')return 'This code does not match the selected authenticator. Check that you selected the original Academy entry and that device date/time is automatic. If fresh codes still fail, use the recovery options below.'
 if(error.code==='mfa_challenge_expired')return 'The verification challenge expired. Submit a fresh code to create a new challenge.'
 if(error.code==='mfa_ip_address_mismatch')return 'Authenticator setup must begin and end on the same network. Restart the unfinished setup without switching networks.'
 if(error.code==='mfa_verification_rejected')return 'The authentication provider rejected this attempt. Sign in again or ask the project administrator for recovery.'
 if(error.code==='mfa_factor_not_found')return 'This authenticator no longer exists. Refresh security settings.'
 if(error.code==='mfa_totp_verify_not_enabled'||error.code==='mfa_totp_enroll_not_enabled')return 'Authenticator verification or enrollment is disabled in the project. Contact the project administrator.'
 if(error.code==='mfa_factor_name_conflict')return 'This authenticator name already exists. Refresh settings before creating another.'
 if(error.code==='session_not_found'||error.code==='refresh_token_not_found')return 'Your session expired. Sign in again.'
 return 'Authenticator action could not be completed. Refresh security settings and try again.'
}
export function verifiedInstructorSession(userId:string,claims:{sub?:unknown;aal?:unknown}|null|undefined,error:unknown){
 return !error&&!!userId&&claims?.sub===userId&&claims?.aal==='aal2'
}
const destinations=new Set(['/instructor','/instructor/classes','/instructor/mastery','/instructor/lessons','/instructor/skills','/instructor/materials','/instructor/delivery','/instructor/classroom','/instructor/reviews','/instructor/plans','/instructor/chat','/instructor/notifications','/instructor/attendance','/instructor/operations','/instructor/certificates'])
export function instructorDestination(value:unknown){return typeof value==='string'&&destinations.has(value)?value:'/instructor'}
export function securityPath(destination:unknown){return '/security?next='+encodeURIComponent(instructorDestination(destination))}
const unavailable={ok:false as const,message:'Unable to load authenticator settings. Please refresh and try again.'}
export async function startFactor(provider:MfaProvider):Promise<EnrollmentResult>{
 try{
  const {data,error}=await provider.listFactors()
  if(error||!data)return unavailable
  if(factorState(data.all).mode!=='setup')return {ok:false,message:'An authenticator already exists or setup is pending. Refresh security settings.'}
  const result=await provider.enroll({factorType:'totp',friendlyName:'TaskHub instructor',issuer:'Shadowroot Academy'})
  if(result.error||!result.data)return {ok:false,message:mfaError(result.error||{})}
  return {ok:true,id:result.data.id,qr:result.data.totp.qr_code,secret:result.data.totp.secret}
 }catch{return unavailable}
}
export async function verifyFactor(provider:MfaProvider,id:string,code:string):Promise<Result>{
 if(!validTotp(code))return {ok:false,message:'Enter exactly six digits from your authenticator app.'}
 try{
  const {data,error}=await provider.listFactors()
  if(error||!data)return unavailable
  if(!canVerifyFactor(data.all,id))return {ok:false,message:'This authenticator is no longer available. Refresh security settings.'}
  const result=await provider.challengeAndVerify({factorId:id,code})
  return result.error?{ok:false,message:mfaError(result.error)}:{ok:true}
 }catch{return unavailable}
}
export async function discardPendingFactor(provider:MfaProvider,id:string):Promise<Result>{
 try{
  const {data,error}=await provider.listFactors()
  if(error||!data)return unavailable
  // Verified authenticators are never intentionally removed by this workflow.
  if(!canDiscardPending(data.all,id))return {ok:false,message:'Only an unfinished authenticator setup can be removed.'}
  const result=await provider.unenroll({factorId:id})
  return result.error?{ok:false,message:mfaError(result.error)}:{ok:true}
 }catch{return unavailable}
}

export async function startBackupFactor(provider:MfaProvider,verifiedSession:boolean):Promise<EnrollmentResult>{
 if(!verifiedSession)return {ok:false,message:'Verify your existing authenticator before adding a replacement.'}
 try{
  const {data,error}=await provider.listFactors()
  if(error||!data)return unavailable
  if(!data.all.some(f=>f.status==='verified'&&f.factor_type==='totp'))return {ok:false,message:'A verified authenticator is required.'}
  if(data.all.some(f=>f.status==='unverified'&&f.factor_type==='totp'))return {ok:false,message:'Complete or discard the existing unfinished setup first.'}
  const r=await provider.enroll({factorType:'totp',friendlyName:'TaskHub replacement '+Date.now().toString(36),issuer:'Shadowroot Academy'})
  if(r.error||!r.data)return {ok:false,message:mfaError(r.error||{})}
  return {ok:true,id:r.data.id,qr:r.data.totp.qr_code,secret:r.data.totp.secret}
 }catch{return unavailable}
}
export async function retireFactor(provider:MfaProvider,id:string,verifiedSession:boolean):Promise<Result>{
 if(!verifiedSession)return {ok:false,message:'An active verified session is required to retire an authenticator.'}
 try{
  const {data,error}=await provider.listFactors()
  if(error||!data)return unavailable
  const verified=data.all.filter(f=>f.status==='verified'&&f.factor_type==='totp')
  if(verified.length<2||!verified.some(f=>f.id===id))return {ok:false,message:'Keep at least one other verified authenticator. Verify a replacement before removing the old one.'}
  const result=await provider.unenroll({factorId:id})
  return result.error?{ok:false,message:mfaError(result.error)}:{ok:true}
 }catch{return unavailable}
}
