export const lessonPhases = [
 {id:'learn',title:'Understand',description:'Concept and example',icon:'book'},
 {id:'practice',title:'Practice',description:'Try and get help',icon:'target'},
 {id:'submit',title:'Build & submit',description:'Evidence and feedback',icon:'code'}
] as const
export type LessonPhase=typeof lessonPhases[number]['id']
/** A saved attempt or a submission response should open the results, not restart the explanation. */
export function initialLessonPhase(hasAttempt:boolean,message?:string):LessonPhase {
 return hasAttempt||['marked','mark-failed','failed','invalid'].includes(message||'')?'submit':'learn'
}
export function adjacentPhase(phase:LessonPhase,direction:-1|1):LessonPhase|null {
 const index=lessonPhases.findIndex(p=>p.id===phase)+direction
 return lessonPhases[index]?.id??null
}
