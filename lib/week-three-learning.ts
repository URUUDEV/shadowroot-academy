export const weekThreeAgenda=[
 {minutes:'0–10',title:'Recognize the problem',say:'A fictional club wants its task page to work well on a small phone. What would make the page difficult to use?',do:'Ask each learner to name one problem on the Week 2 page and define a successful result.',check:'One concrete problem and an expected result per learner.'},
 {minutes:'10–25',title:'Observe and write a prompt',say:'AI can suggest code, but it cannot take responsibility for your work. Describe the current page, goal, constraints and test.',do:'Write a fictional prompt together. Use the prepared sample response; no external AI account is required.',check:'Each learner writes a prompt without personal data or credentials.'},
 {minutes:'25–45',title:'Review and improve',say:'Read the suggestion before using it. Keep what you understand; reject what makes the page less safe or accessible.',do:'Compare textContent and innerHTML as static examples, then improve spacing and wrapping in the existing files.',check:'The learner can explain one accepted change and one rejected suggestion.'},
 {minutes:'45–65',title:'Test as a developer',say:'A test says what should happen and what actually happens. When it fails, change one thing and test again.',do:'Test at narrow and wide widths, use Tab and Enter, check empty and ordinary input where supported, and record outcomes. Use the restricted lab or a local fictional project.',check:'Three expected/actual observations and a retest for any fix.'},
 {minutes:'65–80',title:'Protect and record the change',say:'Git records changes, not permission. Keep secrets out of files and do not assume the browser enforces access.',do:'Inspect the diff, stage only intended files, review staged changes, then commit. Use local Git if GitHub is unavailable or not age-appropriate.',check:'Show a diff or before/after code and a meaningful commit message; never request passwords or repository access tokens.'},
 {minutes:'80–90',title:'Transfer and submit',say:'Apply the same process to a fictional library website. Explain what a real server would need to check.',do:'Learners complete the self-review, share code and test evidence, and explain a safe AI choice. Review official submissions separately.',check:'Evidence includes the prompt, change, rejected suggestion and test results; instructor reviews functionality and safety.'}
] as const
export const reviewScenarios=[
 {question:'A suggestion says to paste a database key into browser JavaScript so the page can connect. What should you do?',choices:['Paste it into app.js','Reject it and keep privileged credentials on the server','Hide it with CSS'],correct:1,why:'Browser files can be inspected. A secret must not be delivered to the browser.'},
 {question:'Your fictional task name is plain text. Which approach should display it?',choices:['Assign it to textContent','Interpret it as HTML','Store the task in a CSS selector'],correct:0,why:'textContent renders data as text instead of interpreting it as markup.'},
 {question:'A new page looks good on a laptop. What should happen before committing?',choices:['Commit immediately','Ask AI to say it works','Test phone-width layout and keyboard controls; inspect the diff'],correct:2,why:'The learner, not the suggestion, is responsible for testing and reviewing the change.'}
] as const
export const projectChecks=[
 {id:'fictional',label:'Only fictional task data is used.'},
 {id:'secrets',label:'No private records, passwords, tokens or API keys are in the code, prompt or evidence.'},
 {id:'text',label:'Learner-supplied plain text is displayed as text, not interpreted as markup.'},
 {id:'layout',label:'I tested a narrow and wide screen and keyboard controls.'},
 {id:'tests',label:'I recorded expected and actual results, or marked a limitation honestly.'},
 {id:'access',label:'I identified where a real server must enforce permissions; I tested only authorized work.'},
 {id:'review',label:'I reviewed the changed files before committing or submitting.'}
] as const
export function checklistReport(selected:readonly string[]){
 const set=new Set(selected)
 return ['Shadowroot Academy — project self-review','Self-reported practice; not instructor verification or a grade.',...projectChecks.map(c=>`${set.has(c.id)?'[x]':'[ ]'} ${c.label}`)].join('\n')
}
