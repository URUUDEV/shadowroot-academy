import {describe,it,expect} from 'vitest'
import {portfolioItems} from '../lib/portfolio-report'
import {blankDraft,githubRepository,imageAllowed,showcaseProjects,exportShowcaseDraft,restoreShowcaseDraft,safeScreenshot,MAX_IMAGE_BYTES} from '../lib/portfolio-showcase'
const items=portfolioItems({code:'PRIVATE_SOURCE',reflection:'PRIVATE_REFLECTION',completed:true,score:100},null,[{week:2,evidence:'OTHER_SOURCE',reflection:'OTHER_REFLECTION',completed:false,score:60}])
describe('portfolio showcase privacy and evidence',()=>{
 it('allows only canonical HTTPS GitHub repository URLs',()=>{
  expect(githubRepository('https://github.com/learner/taskhub/')).toBe('https://github.com/learner/taskhub')
  for(const u of ['javascript:alert(1)','http://github.com/a/b','https://github.com.evil.test/a/b','https://a@github.com/a/b','https://github.com/a/b?token=123','https://github.com/a/b#secret','https://github.com/a/b/blob/main','https://github.com/a/..','https://github.com/a/%2e%2e','https://github.com/a/.'])expect(githubRepository(u)).toBeNull()
 })
 it('accepts only bounded raster images and generated JPEG screenshot data',()=>{
  expect(imageAllowed({type:'image/png',size:1024})).toBe(true)
  expect(imageAllowed({type:'image/jpeg',size:MAX_IMAGE_BYTES+1})).toBe(false)
  expect(imageAllowed({type:'image/svg+xml',size:1024})).toBe(false)
  expect(safeScreenshot('https://example.com/image.jpg')).toBeNull()
  expect(safeScreenshot('data:image/svg+xml;base64,AAAA')).toBeNull()
 })
 it('exports selected projects only, never raw evidence, reflection, private feedback or account identifiers',()=>{
  const result=showcaseProjects(items,{html:{...blankDraft,summary:'Built a fictional club task page',tests:'Checked the input',repository:'https://github.com/learner/taskhub'},'week-2':{...blankDraft,selected:false}})
  expect(result).toHaveLength(1);expect(result[0].score).toBe(100)
  expect(result[0].repository).toBe('https://github.com/learner/taskhub')
  expect(JSON.stringify(result)).not.toMatch(/PRIVATE_SOURCE|PRIVATE_REFLECTION|OTHER_SOURCE|OTHER_REFLECTION/)
 })
 it('saves and restores only allowed draft fields and strips screenshots',()=>{
  const draft=exportShowcaseDraft(items,{html:{...blankDraft,summary:'Fictional page',screenshot:'data:image/jpeg;base64,AAAA'}})
  expect(JSON.stringify(draft)).not.toContain('screenshot')
  expect(restoreShowcaseDraft(draft,items)?.html).toEqual({...blankDraft,summary:'Fictional page'})
  expect(restoreShowcaseDraft({version:1,projects:[{...draft.projects[0],key:'__proto__'}]},items)).toBeNull()
  expect(restoreShowcaseDraft({version:1,projects:[{...draft.projects[0],key:'week-8'}]},items)).toBeNull()
  expect(restoreShowcaseDraft({version:1,projects:[{...draft.projects[0],repository:'https://evil.test'}]},items)).toBeNull()
 })
})
