import {describe,it,expect,vi} from 'vitest'
import {registrationSchema,accountIntent,programmePreference,signupMetadata} from '../lib/auth-flow'
import {mfaError,startBackupFactor,retireFactor,type FactorSummary} from '../lib/mfa-flow'
const primary={id:'primary',factor_type:'totp',status:'verified',friendly_name:'Original'}
const backup={id:'backup',factor_type:'totp',status:'verified',friendly_name:'Replacement'}
const pending={id:'pending',factor_type:'totp',status:'unverified'}
const adapter=(all:FactorSummary[])=>({listFactors:vi.fn(async()=>({data:{all},error:null})),enroll:vi.fn(async()=>({data:{id:'new',totp:{qr_code:'data:image/svg+xml;utf-8,<svg/>',secret:'test-secret'}},error:null})),challengeAndVerify:vi.fn(async()=>({error:null})),unenroll:vi.fn(async()=>({error:null}))})
describe('signup preferences, not authorization',()=>{
 it('requires a valid selected account type',()=>{const base={email:'learner@example.test',password:'long-password-123'};expect(registrationSchema.safeParse(base).success).toBe(false);for(const intent of ['free','private'])expect(registrationSchema.safeParse({...base,intent}).success).toBe(true);for(const intent of ['instructor','admin'])expect(registrationSchema.safeParse({...base,intent}).success).toBe(false)})
 it('uses metadata only for an explicit onboarding preference',()=>{expect(accountIntent({academy_intent:'instructor'})).toBe(null);expect(signupMetadata('private')).toEqual({academy_intent:'private'});expect(accountIntent({role:'instructor'})).toBe(null);expect(accountIntent({academy_intent:'admin'})).toBe(null)})
 it('prefills private and free but does not grant staff access or force the final choice',()=>{expect(programmePreference({academy_intent:'private'})).toBe('private');expect(programmePreference({academy_intent:'free'})).toBe('free');expect(programmePreference({academy_intent:'instructor'})).toBe('free')})
})
describe('MFA renewal security',()=>{
 it('distinguishes wrong code, expired challenge, rate limit, and enrollment IP mismatch',()=>{expect(mfaError({code:'mfa_verification_failed'})).toMatch(/selected authenticator/i);expect(mfaError({code:'mfa_challenge_expired'})).toMatch(/challenge expired/i);expect(mfaError({code:'mfa_ip_address_mismatch'})).toMatch(/same network/i);expect(mfaError({status:429})).toMatch(/wait/i)})
 it('requires an existing verified secure session to add a replacement',async()=>{const a=adapter([primary]);expect((await startBackupFactor(a,false)).ok).toBe(false);expect(a.enroll).not.toHaveBeenCalled();expect((await startBackupFactor(a,true)).ok).toBe(true);expect(a.enroll).toHaveBeenCalledTimes(1)})
 it('prevents duplicate pending setup during renewal',async()=>{const a=adapter([primary,pending]);expect((await startBackupFactor(a,true)).ok).toBe(false);expect(a.enroll).not.toHaveBeenCalled()})
 it('refuses to retire the last verified authenticator or retire from AAL1',async()=>{const a=adapter([primary]);expect((await retireFactor(a,'primary',true)).ok).toBe(false);expect(a.unenroll).not.toHaveBeenCalled();const b=adapter([primary,backup]);expect((await retireFactor(b,'primary',false)).ok).toBe(false);expect(b.unenroll).not.toHaveBeenCalled()})
 it('allows retiring only an owned verified factor when another verified TOTP remains',async()=>{const a=adapter([primary,backup]);expect((await retireFactor(a,'foreign',true)).ok).toBe(false);expect((await retireFactor(a,'primary',true)).ok).toBe(true);expect(a.unenroll).toHaveBeenCalledWith({factorId:'primary'})})
})
