export const checklist=[
 {key:'profile',title:'Confirm your enrollment',detail:'Check programme, learner ID and enrollment status.',href:'/apply'},
 {key:'rules',title:'Read the safety agreement',detail:'Use fictional data, authorized systems and guardian-supervised arrangements where required.',href:'/resources'},
 {key:'device',title:'Check your device and internet',detail:'Open TaskHub and download the readiness assessment.',href:'/resources'},
 {key:'meeting',title:'Find your scheduled classes',detail:'Locate the meeting and check the time in CAT.',href:'/live'},
 {key:'practice',title:'Try your first practical exercise',detail:'Explore the safe coding demo before your lesson.',href:'/demo/index.html'}
] as const
export const statuses=['present','late','excused','absent'] as const
export const challenges=[
 {title:'Build a welcome page',task:'Create HTML with a heading, paragraph and a list of three fictional club activities.',check:'Open the file in your browser and check the heading and list.'},
 {title:'Design a task list',task:'Write a semantic HTML list of four fictional tasks. Add a label and input for a new task.',check:'Explain why the input alone does not save a task.'},
 {title:'Make a page readable',task:'Build a heading hierarchy and use CSS locally to improve spacing and text contrast.',check:'Read it at narrow screen width; record what you changed.'},
 {title:'Debug broken HTML',task:'Write a small list with a deliberate missing closing tag, then correct it. Use your own sample.',check:'Compare the before and after markup and explain the fix.'},
 {title:'Design safe sample data',task:'Build a fictional user profile form. Add labels and avoid collecting real personal data.',check:'Explain one unnecessary field you removed and why.'},
 {title:'Trace a request',task:'Create a small HTML page with a button and sketch what a backend request would require.',check:'Explain who must check permission before storing data.'},
 {title:'Test and transfer',task:'Adapt your task page into a fictional library or sports club page.',check:'Record two expected vs actual checks and one access rule.'}
] as const
export function catDate(now=Date.now()){return new Date(now+7200000).toISOString().slice(0,10)}
export function dailyChallenge(date=catDate()){const days=Math.floor((Date.parse(date+'T00:00:00Z')-Date.UTC(2027,0,1))/86400000);return challenges[((days%7)+7)%7]}
export function eligibleForClass(c:{programme:string;learner_user_id:string|null;shared_orientation:boolean;starts_at:string;duration:number},e:{user_id:string;programme:string;created_at:string;active:boolean;cohort:string}){return e.active&&e.cohort==='C01'&&Date.parse(e.created_at)<=Date.parse(c.starts_at)+c.duration*60000&&(c.shared_orientation||c.programme==='free'&&e.programme==='free'||c.programme==='private'&&e.programme==='private'&&c.learner_user_id===e.user_id)}
export function badges(c:{ready:number;missions:number;practice:number;attended:number}){return [{title:'Launch ready',detail:'All five onboarding checks self-confirmed',earned:c.ready===5},{title:'First builder',detail:'HTML mission passed',earned:c.missions>=3},{title:'ROOT explorer',detail:'All six Week 1 missions passed',earned:c.missions>=6},{title:'Practice habit',detail:'Three daily practice entries recorded',earned:c.practice>=3},{title:'Class participant',detail:'Instructor recorded present or late',earned:c.attended>0}]}
