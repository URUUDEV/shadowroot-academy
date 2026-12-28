export type ApplicationState = 'not-started'|'pending'|'needs_info'|'waitlisted'|'approved'|'inactive'|'unknown'
export function applicantState(status:string|null,hasInactiveEnrollment:boolean):ApplicationState{
 if(hasInactiveEnrollment)return 'inactive'
 if(status===null)return 'not-started'
 return ['pending','needs_info','waitlisted','approved'].includes(status)?status as ApplicationState:'unknown'
}
export const applicantCopy:Record<ApplicationState,{label:string,title:string,description:string}> = {
 'not-started':{label:'Not started',title:'Complete your application',description:'Choose your learning programme and submit your application to be considered for admission.'},
 pending:{label:'Under review',title:'Your application is received.',description:'Your application is waiting for instructor review. Your learning workspace unlocks when an active enrollment is approved.'},
 needs_info:{label:'More information needed',title:'An update is needed.',description:'The instructor needs more information before a decision. Contact the academy to clarify what is required.'},
 waitlisted:{label:'Waitlisted',title:'You are on the waitlist.',description:'The instructor will contact you when a place becomes available. Your learning workspace is not active yet.'},
 approved:{label:'Awaiting activation',title:'We are checking your enrollment.',description:'Your application is approved, but an active enrollment was not found. Contact the academy before starting lessons.'},
 inactive:{label:'Enrollment inactive',title:'Your enrollment is inactive.',description:'Contact the instructor to confirm your current enrollment status. Learning access is paused.'},
 unknown:{label:'Unavailable',title:'Your status needs checking.',description:'We could not interpret your application status. Contact the academy for help.'}
}
