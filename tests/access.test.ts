import {beforeEach,describe,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({getUser:vi.fn(),getClaims:vi.fn(),maybeSingle:vi.fn(),configured:vi.fn(()=>true),redirect:vi.fn((url:string)=>{throw new Error('REDIRECT:'+url)})}))
vi.mock('server-only',()=>({}))
vi.mock('next/navigation',()=>({redirect:mocks.redirect}))
vi.mock('../lib/supabase/server',()=>({configured:mocks.configured,supabase:async()=>({auth:{getUser:mocks.getUser,getClaims:mocks.getClaims},from:()=>({select:()=>({eq:()=>({maybeSingle:mocks.maybeSingle})})})})}))
import {requireInstructor,requireUser,requireLearner} from '../lib/access'
beforeEach(()=>{vi.clearAllMocks();mocks.configured.mockReturnValue(true);mocks.getUser.mockResolvedValue({data:{user:{id:'staff-id'}},error:null});mocks.maybeSingle.mockResolvedValue({data:{user_id:'staff-id'},error:null});mocks.getClaims.mockResolvedValue({data:{claims:{sub:'staff-id',aal:'aal2'}},error:null})})
describe('server authorization gates',()=>{
 it('redirects unconfigured and unauthenticated requests',async()=>{mocks.configured.mockReturnValueOnce(false);await expect(requireUser()).rejects.toThrow('REDIRECT:/login?message=setup');mocks.getUser.mockResolvedValueOnce({data:{user:null},error:null});await expect(requireInstructor()).rejects.toThrow('REDIRECT:/login')})
 it('requires instructor membership before inspecting the assurance level',async()=>{mocks.maybeSingle.mockResolvedValueOnce({data:null,error:null});await expect(requireInstructor()).rejects.toThrow('REDIRECT:/workspace');expect(mocks.getClaims).not.toHaveBeenCalled()})
 it('fails closed if the role lookup cannot be verified',async()=>{mocks.maybeSingle.mockResolvedValueOnce({data:null,error:{code:'timeout'}});await expect(requireInstructor('/instructor/classes')).rejects.toThrow('REDIRECT:/security?next=%2Finstructor%2Fclasses')})
 it('requires AAL2 and restores the intended instructor route',async()=>{mocks.getClaims.mockResolvedValueOnce({data:{claims:{sub:'staff-id',aal:'aal1'}},error:null});await expect(requireInstructor('/instructor/mastery')).rejects.toThrow('REDIRECT:/security?next=%2Finstructor%2Fmastery')})
 it('rejects a verified claim for a different user',async()=>{mocks.getClaims.mockResolvedValueOnce({data:{claims:{sub:'other',aal:'aal2'}},error:null});await expect(requireInstructor()).rejects.toThrow('REDIRECT:/security')})
 it('rejects invalid or unavailable claims even with a claimed AAL2',async()=>{mocks.getClaims.mockResolvedValueOnce({data:{claims:{sub:'staff-id',aal:'aal2'}},error:{code:'invalid'}});await expect(requireInstructor()).rejects.toThrow('REDIRECT:/security')})
 it('permits verified instructor sessions only after role and trusted claim checks',async()=>{expect((await requireInstructor()).user.id).toBe('staff-id');expect(mocks.getUser).toHaveBeenCalledTimes(1);expect(mocks.getClaims).toHaveBeenCalledTimes(1)})
 it('blocks inactive or missing enrollment and permits active learners',async()=>{mocks.maybeSingle.mockResolvedValueOnce({data:{programme:'free',active:false},error:null});await expect(requireLearner()).rejects.toThrow('REDIRECT:/workspace?message=admission-required');mocks.maybeSingle.mockResolvedValueOnce({data:{programme:'private',active:true},error:null});expect((await requireLearner()).enrollment.programme).toBe('private')})
})
