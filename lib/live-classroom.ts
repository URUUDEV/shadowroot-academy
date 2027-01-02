// Foundational Week 1 activities. No arbitrary content or learner data goes to an AI service.
export const classroomActivities=[
 {title:'Recognize the problem',task:'Think of a fictional school club that keeps forgetting its tasks. Explain one problem a website could solve before building.',question:'Which is a useful first requirement?',options:['Use a green background','Help club members see and track their tasks','Add every feature at once'],correct:2,explanation:'A requirement describes a real user need, not just the appearance of a page.'},
 {title:'Observe the web request',task:'Draw browser → backend → database, then explain which part verifies permission.',question:'Who must decide whether a learner can read a private task?',options:['The backend permission check','The page color','The browser button'],correct:1,explanation:'A trusted backend must check permissions even if someone bypasses the visible page.'},
 {title:'Build the first page',task:'Open the coding workspace. Build a fictional heading, list, label, input and button. Explain what each element does.',question:'What happens if you add an HTML button without any behavior or storage?',options:['It creates a database','It automatically saves tasks','It displays a control but does not save a task'],correct:3,explanation:'HTML describes structure. Behavior and persistent storage need additional code.'},
 {title:'Protect data and review AI',task:'Discuss using fictional task data. Explain why passwords and real student records should stay out of AI prompts.',question:'An AI suggestion asks for a real database password. What should you do?',options:['Use fictional placeholders and inspect the suggestion','Paste the password','Publish the password to GitHub'],correct:1,explanation:'Never share credentials. Use fictional data and independently review suggestions.'},
 {title:'Test and debug',task:'Predict what the heading and list should display, preview the page, and record the actual result. Correct one issue.',question:'What is a useful test record?',options:['The page looks nice','Expected result, actual result, fix and retest if needed','The instructor said it is fine'],correct:2,explanation:'Testing compares expectations with observations and confirms whether a fix works.'},
 {title:'Transfer and reflect',task:'Adapt the task page for a fictional library. Identify its users, records and one access rule.',question:'What shows you can apply the concept independently?',options:['Copy the TaskHub example without explanation','Change only the color','Explain and adapt the structure to solve the library problem'],correct:3,explanation:'Transfer means applying an understood idea to a new problem.'}
] as const
export type Round={id:string;class_id:string;stage:number;opened_at:string;closed_at:string|null}
export type Answer={round_id:string;user_id:string;choice:number;confidence:string}
export const classroomActivity=(stage:number)=>Number.isInteger(stage)&&stage>=1&&stage<=classroomActivities.length?classroomActivities[stage-1]:undefined
export function classroomOpen(c:{status:string;shared_orientation:boolean;starts_at:string;duration:number},now=Date.now()){
 const start=Date.parse(c.starts_at)
 return c.status==='scheduled'&&!c.shared_orientation&&Number.isFinite(start)&&c.duration>0&&now>=start-15*60000&&now<start+(c.duration+15)*60000
}
export function summarizeAnswers(roster:readonly {user_id:string}[],answers:readonly Answer[],round:Round){
 const a=classroomActivity(round.stage),ids=new Set(roster.map(r=>r.user_id))
 const unique=new Map(answers.filter(x=>x.round_id===round.id&&ids.has(x.user_id)).map(x=>[x.user_id,x]))
 const selected=[...unique.values()]
 return {eligible:ids.size,responded:selected.length,correct:selected.filter(x=>x.choice===a?.correct).length,help:selected.filter(x=>x.confidence==='need_help').length}
}
