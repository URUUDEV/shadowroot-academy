import {describe,it,expect} from 'vitest'
import {skillSnapshot,knowledgeChecks,checkAnswer,missingHtmlChecks,htmlCoaching,nextPractice} from '../lib/learning-coach'
import {practiceChecks} from '../lib/html-practice'
import type {Progress} from '../lib/mastery'
const row=(step:number,completed:boolean):Progress=>({step,completed,score:completed?100:20,attempts:1,checks:{},reflection:'',code:'',updated_at:''})
describe('evidence-based skills',()=>{
 it('never marks an unattempted or failed mission as passed',()=>{const skills=skillSnapshot([row(1,true),row(2,false)]);expect(skills.map(s=>s.status)).toEqual(['mission passed','practising','not started','not started','not started','not started']);expect(skills[2].score).toBeNull()})
 it('does not invent instructor assessments or unlock skipped missions',()=>{expect(nextPractice([row(1,true),row(3,true)])).toBe(2);expect(nextPractice([1,2,3,4,5,6].map(s=>row(s,true)))).toBeNull()})
})
describe('practice check bank',()=>{
 it('includes two distinct valid questions per mission with actionable feedback',()=>{expect(Object.keys(knowledgeChecks)).toEqual(['1','2','3','4','5','6']);const all=Object.values(knowledgeChecks).flat();expect(new Set(all.map(q=>q.id)).size).toBe(12);for(const q of all){expect(q.choices).toHaveLength(3);expect(checkAnswer(q,q.correct)).toEqual({correct:true,message:q.why});expect(checkAnswer(q,(q.correct+1)%3)).toEqual({correct:false,message:q.hint});expect(checkAnswer(q,-1)).toBeNull();expect(checkAnswer(q,1.5)).toBeNull()}})
})
describe('debugging coach',()=>{
 it('has three progressive hints for every existing practice check',()=>{const checks=practiceChecks({querySelectorAll:()=>[]});expect(Object.keys(htmlCoaching)).toEqual(Object.keys(checks));expect(missingHtmlChecks(checks)).toHaveLength(5);for(const item of missingHtmlChecks(checks))expect(item.hints).toHaveLength(3)})
 it('only reveals help for known failed preview checks',()=>{expect(missingHtmlChecks({'Heading with text':true,'Button with text':false,'Unexpected key':false}).map(h=>h.name)).toEqual(['Button with text']);expect(missingHtmlChecks({})).toEqual([])})
})
