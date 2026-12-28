import {it,expect} from 'vitest'
import {practiceChecks} from '../lib/html-practice'
function fake(items:Record<string,string[]>){return {querySelectorAll:(s:string)=>(items[s]||[]).map(textContent=>({textContent}))}}
it('checks only visible nonempty sanitized headings, paragraphs, list items, labels and buttons',()=>{const result=practiceChecks(fake({'h1':['TaskHub'],'p':[''],'ul > li,ol > li':['one','two','three',' '],'label':['Task'],'input':[''],'button':['Add']}));expect(result).toEqual({'Heading with text':true,'Paragraph with text':false,'List with four items':false,'Label and input':true,'Button with text':true})})
it('passes a complete sanitized page and fails absent controls',()=>{const t=fake({'h1':['Tasks'],'p':['A board'],'ul > li,ol > li':['one','two','three','four'],'label':['Task'],'input':[''],'button':['Add']});expect(Object.values(practiceChecks(t)).every(Boolean)).toBe(true);expect(Object.values(practiceChecks(fake({}))).every(v=>!v)).toBe(true)})
