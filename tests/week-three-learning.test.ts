import {describe,it,expect} from 'vitest'
import {projectChecks,checklistReport,reviewScenarios,weekThreeAgenda} from '../lib/week-three-learning'
describe('Week three practice',()=>{
 it('has continuous 90-minute teaching agenda',()=>{
 const ranges=weekThreeAgenda.map(a=>a.minutes.split('–').map(Number))
 expect(ranges[0][0]).toBe(0);expect(ranges.at(-1)?.[1]).toBe(90)
 ranges.slice(1).forEach((r,i)=>expect(r[0]).toBe(ranges[i][1]))
 })
 it('provides unique self-review criteria and valid scenarios',()=>{
 expect(new Set(projectChecks.map(x=>x.id)).size).toBe(projectChecks.length)
 reviewScenarios.forEach(q=>expect(q.choices[q.correct]).toBeTruthy())
 })
 it('reports only known selected checks and distinguishes self-review from grade',()=>{
 const report=checklistReport(['fictional','fictional','unknown'])
 expect(report.match(/\[x\]/g)).toHaveLength(1)
 expect(report.match(/\[ \]/g)).toHaveLength(projectChecks.length-1)
 expect(report).not.toContain('unknown')
 expect(report).toContain('not instructor verification or a grade')
 })
})
