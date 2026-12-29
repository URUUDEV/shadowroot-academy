import {describe,it,expect} from 'vitest'
import {fileAllowed,codeStats,MAX_SOURCE_LENGTH} from '../lib/editor-tools'
import {awardReadiness} from '../lib/certificate-plan'
describe('code workspace',()=>{
 it('accepts text source only, case insensitive, limited to official submission size',()=>{
  expect(fileAllowed('index.HTML',100)).toBe(true)
  expect(fileAllowed('main.js',MAX_SOURCE_LENGTH)).toBe(true)
  expect(fileAllowed('image.png',100)).toBe(false)
  expect(fileAllowed('archive.zip',100)).toBe(false)
  expect(fileAllowed('index.html',MAX_SOURCE_LENGTH+1)).toBe(false)
  expect(fileAllowed('index.html',100,['html','htm'])).toBe(true)
  expect(fileAllowed('main.js',100,['html','htm'])).toBe(false)
 })
 it('counts lines and characters including empty source',()=>{
  expect(codeStats('')).toEqual({lines:1,characters:0})
  expect(codeStats('one\ntwo\n')).toEqual({lines:3,characters:8})
 })
})
describe('certificate readiness',()=>{
 const missions=[1,2,3,4,5,6].map(step=>({step,completed:true}))
 const weeks=[2,3,4,5,6,7,8].map(week=>({week,completed:true}))
 it('requires every unique mission and all seven later weeks',()=>{
  expect(awardReadiness(missions,weeks)).toMatchObject({missions:6,weeks:8,readyForReview:true})
  expect(awardReadiness([...missions.slice(0,5),missions[0]],weeks)).toMatchObject({missions:5,weeks:7,readyForReview:false})
  expect(awardReadiness(missions,weeks.slice(0,6))).toMatchObject({missions:6,weeks:7,readyForReview:false})
 })
 it('excludes failed and unknown records and never issues a certificate',()=>{
  expect(awardReadiness([{step:1,completed:false},{step:99,completed:true}],[{week:9,completed:true}])).toEqual({missions:0,weeks:0,readyForReview:false})
 })
})
