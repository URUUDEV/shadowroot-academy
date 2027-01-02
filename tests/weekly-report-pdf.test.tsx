import {it,expect} from 'vitest'
import {renderToBuffer} from '@react-pdf/renderer'
import {weeklyReportDocument} from '../lib/weekly-report-document'
import {missions} from '../lib/curriculum'
import {weekWindow} from '../lib/portfolio-report'
it('renders a full Week 1 report with synthetic evidence as a single-page PDF',async()=>{
 const data=await renderToBuffer(weeklyReportDocument({week:1,title:'Web & development foundations',learnerCode:'TEST-0001',programme:'free',window:weekWindow(1),rows:missions.map((m,i)=>({label:'Mission '+(i+1)+': '+m.title,record:{completed:i<4,score:i<4?100:40,attempts:3}})),counts:{present:1,late:0,excused:0,absent:0},practiceDays:3,assessment:{score:73,mastered:false,safety_ok:true},generated:'10/01/2027'}))
 expect(data.subarray(0,4).toString()).toBe('%PDF')
 expect(data.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
})
