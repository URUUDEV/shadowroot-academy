import {missions} from './curriculum'
import {missionGuides} from './week-one-learning'
export const helpTopics=['explain','example','debug'] as const
export type HelpTopic=typeof helpTopics[number]
export const topicLabels:Record<HelpTopic,string>={explain:'Explain simply',example:'Show a different example',debug:'Help me get unstuck'}
export const DAILY_LEARNER_LIMIT=3
export const DAILY_ACADEMY_LIMIT=30
export const AI_MAX_TOKENS=220
export const AI_MODEL='openai/gpt-4.1-mini'
const exercises=[
 'Name a fictional user, one repeated problem and one outcome that person could demonstrate.',
 'Draw three boxes for the browser, backend and database. Trace an imaginary request and explain where permission is checked.',
 'Change one element in a fictional reading list. Preview it and explain why the visible control cannot save anything yet.',
 'Imagine a fictional sports club. Identify a private field and explain which trusted layer must enforce access.',
 'Write one expected result, compare it to the actual preview, change one thing and repeat the test.',
 'Choose a fictional equipment booking system. Describe the users, records, interface and a permission rule.'
] as const
export function parseTutorRequest(value:unknown):{step:number;topic:HelpTopic}|null{
 if(!value||typeof value!=='object'||Array.isArray(value))return null
 const o=value as Record<string,unknown>
 if(Object.keys(o).length!==2||typeof o.step!=='number'||!Number.isInteger(o.step)||o.step<1||o.step>6||!helpTopics.includes(o.topic as HelpTopic))return null
 return {step:o.step,topic:o.topic as HelpTopic}
}
export function guideFor(step:number,topic:HelpTopic){
 const g=missionGuides[step-1]
 if(!g)return null
 return {title:topicLabels[topic],hint:topic==='explain'?g.explanation:topic==='example'?g.example:g.hint,tryNext:exercises[step-1],check:g.check}
}
export function recommendedMission(rows:readonly {step:number;completed:boolean;attempts:number;score:number}[]){
 const missing=[1,2,3,4,5,6].find(step=>!rows.some(r=>r.step===step&&r.completed))
 if(!missing)return {step:6,title:'Transfer your skills',detail:'All six foundation missions passed. Revisit the transfer exercise, or continue to released lessons.',topic:'example' as const,finished:true}
 const row=rows.find(r=>r.step===missing)
 return {step:missing,title:missions[missing-1].title,detail:row?'Review your latest marked attempt, use a debugging hint, and retry.':'Begin the next unlocked mission with a short explanation and a practice example.',topic:row?'debug' as const:'explain' as const,finished:false}
}
export function tutorPrompt(step:number,topic:HelpTopic){
 const guide=guideFor(step,topic)
 if(!guide)return null
 // Only fixed curriculum content travels to the provider; never learner identity, work or free text.
 return [{role:'system',content:'You are an educational assistant for a beginner web development course. Give 2–4 short, age-appropriate sentences in plain text. Teach through a different fictional example and a guiding question. Do not provide a complete assignment, answer key, executable code, links, request for personal data, or instructions targeting real systems. Stay on the named topic, and say if unsure.'},{role:'user',content:'Topic: '+missions[step-1].title+'. Help type: '+topicLabels[topic]+'. Curriculum context: '+guide.hint+'. Offer one small action or question for independent practice.'}]
}
export function safeTutorOutput(value:unknown):string|null{
 if(typeof value!=='string')return null
 const t=value.trim()
 if(t.length<15||t.length>1000||/https?:\/\/|www\.|[<>]|```|\b(?:api[_ -]?key|password)\s*[:=]|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(t))return null
 return t
}
export function tutorConfigured(env:Record<string,string|undefined>){return env.ACADEMY_AI_TUTOR_ENABLED==='true'&&!!env.ACADEMY_TUTOR_QUOTA_SECRET&&env.ACADEMY_TUTOR_QUOTA_SECRET.length>=32&&!!env.AI_GATEWAY_API_KEY}
