import {nextStep,type Progress} from './mastery'

export const skillDefinitions=[
 {step:1,title:'Problem solving',description:'Identify users, requirements and a useful outcome.'},
 {step:2,title:'Web architecture',description:'Explain the roles of the browser, server and database.'},
 {step:3,title:'HTML foundations',description:'Build and inspect a static page with meaningful elements.'},
 {step:4,title:'Secure development & AI',description:'Protect private data and review AI advice before using it.'},
 {step:5,title:'Testing & debugging',description:'Compare expected and actual behavior and explain limitations.'},
 {step:6,title:'Transfer & design',description:'Apply a design pattern to a different real-world problem.'}
] as const

export type SkillStatus='not started'|'practising'|'mission passed'
export function skillSnapshot(rows:Pick<Progress,'step'|'completed'|'attempts'|'score'>[]){
 return skillDefinitions.map(skill=>{
  const row=rows.find(r=>r.step===skill.step)
  const status:SkillStatus=row?.completed?'mission passed':row?'practising':'not started'
  return {...skill,status,attempts:row?.attempts??0,score:row?.score??null}
 })
}
export function nextPractice(rows:Progress[]){const step=nextStep(rows);return step<=6?step:null}

type Question={id:string;scenario:string;choices:readonly string[];correct:number;why:string;hint:string}
export const knowledgeChecks:Readonly<Record<number,readonly Question[]>>={
 1:[
 {id:'1a',scenario:'A school club loses track of equipment borrowed by members. What should the first version focus on?',choices:['A moving background','Recording who borrowed an item and when it is due','A complicated login animation'],correct:1,why:'A requirement solves a real user problem. The club needs a record of loans and due dates before adding decoration.',hint:'Think about the problem caused by losing the equipment records.'},
 {id:'1b',scenario:'How could the club tell if its new system is useful?',choices:['Members can quickly find an overdue item','The site uses the most colours','The code has the most lines'],correct:0,why:'A useful outcome is something people can do or measure, not the size or appearance of the code.',hint:'Choose an outcome a real user could demonstrate.'}],
 2:[
 {id:'2a',scenario:'A learner opens a fictional library account. What should happen before the server returns private borrowing records?',choices:['The font changes','The database sends all records to everyone','The server verifies the learner is allowed to see the records'],correct:2,why:'A backend must check identity and permission before returning private information.',hint:'Which component is trusted to apply access rules?'},
 {id:'2b',scenario:'A browser displays a book title returned by a server. Which layer turns that data into something readable on the screen?',choices:['The database file','The frontend','The network cable'],correct:1,why:'The frontend presents information; the backend processes requests and the database stores data.',hint:'Think of the part the reader actually sees.'}],
 3:[
 {id:'3a',scenario:'You are making a grocery checklist. Which HTML element groups related items?',choices:['A paragraph with no list','A heading alone','A list containing list items'],correct:2,why:'A list groups related items semantically, which helps readers and assistive technology.',hint:'Think about the structure of a shopping list.'},
 {id:'3b',scenario:'You add an input so someone can type a book title. What helps them understand what to enter?',choices:['A descriptive label','An empty heading','A second unrelated button'],correct:0,why:'A label explains the input. In a real form it should also be associated with the input using matching for and id attributes.',hint:'Imagine using the form without knowing what the blank box is for.'}],
 4:[
 {id:'4a',scenario:'An AI assistant asks for a real customer email list so it can explain an example. What is a safer response?',choices:['Publish the list in a public repository','Use invented addresses and remove private data','Send the entire list because AI is always safe'],correct:1,why:'Use fictional data and protect personal information and secrets. Review AI output before using it.',hint:'Could the example work without real customer data?'},
 {id:'4b',scenario:'A website hides the Delete button for normal members. A member sends a delete request anyway. What should happen?',choices:['The request must succeed','The browser alone should decide','The server should reject the request if the member lacks permission'],correct:2,why:'Visibility is not authorization. The trusted server enforces permission for each protected action.',hint:'A hidden button does not stop someone sending a request.'}],
 5:[
 {id:'5a',scenario:'Your page should show four tasks, but the preview shows only three. What is a sensible next step?',choices:['Compare the expected and actual list, fix the missing item, then preview again','Delete the entire project','Declare the test passed'],correct:0,why:'Debugging starts with a specific difference, a small fix and a repeatable test.',hint:'Change one thing and check again.'},
 {id:'5b',scenario:'A static booking page shows a Reserve button. Which statement is supported by observing it in the safe preview?',choices:['The booking is saved to a live database','A button exists in the interface','The server has verified every user'],correct:1,why:'Static preview confirms visible structure only, not storage, server rules or real interactions.',hint:'What did you actually observe?'}],
 6:[
 {id:'6a',scenario:'You adapt a task board into a fictional sports equipment booking app. Which change makes the design fit the new problem?',choices:['Keep task names and everything else unchanged','Change only the logo','Use equipment, booking dates, members and approval rules'],correct:2,why:'Transfer means adapting users, data and rules to the new problem rather than copying blindly.',hint:'Ask what the new users need to record and do.'},
 {id:'6b',scenario:'Only the coach should approve equipment bookings. Where should this rule ultimately be enforced?',choices:['On the server, for every approval request','In the page background colour','In a help message only'],correct:0,why:'Approval is a permission rule. It belongs in the trusted server logic.',hint:'Which layer still has control if somebody bypasses the interface?'}]
}
export function checkAnswer(question:Question,choice:number){
 if(!Number.isInteger(choice)||choice<0||choice>=question.choices.length)return null
 return {correct:choice===question.correct,message:choice===question.correct?question.why:question.hint}
}
export const htmlCoaching:Readonly<Record<string,readonly [string,string,string]>>={
 'Heading with text':['Can a reader immediately tell what the page is about?','Look for a visible main heading with some meaningful words.','Try a matching opening and closing h1 tag around your own title.'],
 'Paragraph with text':['What sentence tells a new visitor why the page exists?','A paragraph must contain visible text, not just an empty tag.','Place a sentence between a p opening and closing tag.'],
 'List with four items':['Count the visible tasks in your preview. Do you see four separate items?','Each task needs its own non-empty list item inside one list.','Use ul or ol around four li elements; close each li before starting another.'],
 'Label and input':['Can a visitor tell what the blank field is for?','Check that a visible label and an input both exist.','Use label and input elements. In a real form, match the label for attribute to the input id.'],
 'Button with text':['Can a visitor see an action they might take?','A button needs meaningful visible text.','Put an action word between the button opening and closing tags. HTML alone will not save a task.']
}
export function missingHtmlChecks(checks:Record<string,boolean>){return Object.entries(htmlCoaching).filter(([name])=>checks[name]===false).map(([name,hints])=>({name,hints}))}
