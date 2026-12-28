import {describe,it,expect,vi} from 'vitest'
import {factorState,canDiscardPending,canVerifyFactor,validTotp,mfaError,verifiedInstructorSession,instructorDestination,verifyFactor,discardPendingFactor,startFactor,type FactorSummary} from '../lib/mfa-flow'
const verified={id:'verified',factor_type:'totp',status:'verified',friendly_name:'Primary'}
const pending={id:'pending',factor_type:'totp',status:'unverified',friendly_name:'Setup'}
const phone={id:'phone',factor_type:'phone',status:'verified'}
const adapter=(factors:FactorSummary[]=[])=>({
 listFactors:vi.fn(async()=>({data:{all:factors},error:null})),
 enroll:vi.fn(async()=>({data:{id:'new',totp:{qr_code:'data:image/svg+xml;utf-8,<svg/>',secret:'test-secret'}},error:null})),
 challengeAndVerify:vi.fn(async()=>({error:null})),
 unenroll:vi.fn(async()=>({error:null}))
})
describe('instructor MFA workflow',()=>{
 it('starts only when no active or pending factor exists',()=>expect(factorState([]).mode).toBe('setup'))
 it('detects interrupted setup in all factors, not just verified TOTP',()=>expect(factorState([pending]).mode).toBe('pending'))
 it('prefers a verified TOTP and permits selecting another verified factor',()=>{const s=factorState([pending,verified,{...verified,id:'backup'}]);expect(s.mode).toBe('challenge');expect(s.factors.map(f=>f.id)).toEqual(['verified','backup'])})
 it('does not offer enrollment when an unsupported verified factor exists',()=>expect(factorState([phone]).mode).toBe('unsupported'))
 it('never permits deletion of verified factors or unknown IDs',()=>{expect(canDiscardPending([verified,pending],'verified')).toBe(false);expect(canDiscardPending([pending],'missing')).toBe(false);expect(canDiscardPending([pending],'pending')).toBe(true)})
 it('only verifies a TOTP belonging to the current user',()=>{expect(canVerifyFactor([verified,pending,phone],'verified')).toBe(true);expect(canVerifyFactor([pending],'pending')).toBe(true);expect(canVerifyFactor([phone],'phone')).toBe(false);expect(canVerifyFactor([verified],'other')).toBe(false)})
 it('validates exactly six ASCII digits including a leading zero',()=>{expect(validTotp('012345')).toBe(true);for(const value of ['12345','1234567','1e1234','１２３４５６',' 123456'])expect(validTotp(value)).toBe(false)})
 it('maps errors without revealing provider messages',()=>{expect(mfaError({status:429})).toContain('wait');expect(mfaError({code:'mfa_verification_failed'})).toContain('code');expect(mfaError({code:'private-key-secret'})).not.toContain('private-key-secret')})
 it('requires verified claims to match the authenticated user and AAL2',()=>{expect(verifiedInstructorSession('u',{sub:'u',aal:'aal2'},null)).toBe(true);expect(verifiedInstructorSession('u',{sub:'other',aal:'aal2'},null)).toBe(false);expect(verifiedInstructorSession('u',{sub:'u',aal:'aal1'},null)).toBe(false);expect(verifiedInstructorSession('u',{sub:'u',aal:'aal2'},new Error('bad'))).toBe(false)})
 it('only restores known instructor destinations',()=>{expect(instructorDestination('/instructor/classes')).toBe('/instructor/classes');for(const s of ['https://evil.test','//evil.test','/instructor/../workspace','/instructor?next=https://evil.test','/security'])expect(instructorDestination(s)).toBe('/instructor')})
 it('refuses to create a duplicate pending or verified factor',async()=>{for(const f of [pending,verified,phone]){const a=adapter([f]);expect((await startFactor(a)).ok).toBe(false);expect(a.enroll).not.toHaveBeenCalled()}})
 it('enrolls once when no factor exists and returns only enrollment data',async()=>{const a=adapter();expect(await startFactor(a)).toMatchObject({ok:true,id:'new'});expect(a.enroll).toHaveBeenCalledTimes(1)})
 it('does not attempt challenge for an invalid code or foreign factor',async()=>{const a=adapter([verified]);expect((await verifyFactor(a,'verified','123')).ok).toBe(false);expect((await verifyFactor(a,'other','123456')).ok).toBe(false);expect(a.challengeAndVerify).not.toHaveBeenCalled()})
 it('challenges the selected owned factor with the exact code',async()=>{const a=adapter([verified]);expect((await verifyFactor(a,'verified','012345')).ok).toBe(true);expect(a.challengeAndVerify).toHaveBeenCalledWith({factorId:'verified',code:'012345'})})
 it('rechecks factor status before discarding an interrupted setup',async()=>{const a=adapter([verified]);expect((await discardPendingFactor(a,'verified')).ok).toBe(false);expect(a.unenroll).not.toHaveBeenCalled();const b=adapter([pending]);expect((await discardPendingFactor(b,'pending')).ok).toBe(true);expect(b.unenroll).toHaveBeenCalledWith({factorId:'pending'})})
 it('fails closed when factor lookup fails',async()=>{const a=adapter();a.listFactors.mockRejectedValue(new Error('unavailable'));expect((await startFactor(a)).ok).toBe(false);expect((await verifyFactor(a,'verified','123456')).ok).toBe(false);expect((await discardPendingFactor(a,'pending')).ok).toBe(false);expect(a.enroll).not.toHaveBeenCalled();expect(a.challengeAndVerify).not.toHaveBeenCalled();expect(a.unenroll).not.toHaveBeenCalled()})
})
