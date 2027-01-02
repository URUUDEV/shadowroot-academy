import {describe,it,expect} from 'vitest'
import {classroomActivities,classroomActivity,classroomOpen,summarizeAnswers} from '../lib/live-classroom'
const starts=Date.parse('2027-01-04T17:00:00Z'),c={starts_at:new Date(starts).toISOString(),duration:90,shared_orientation:false,status:'scheduled'}
describe('Classroom activity content and timing',()=>{
 it('has six valid exercises and refuses invalid activity IDs',()=>{expect(classroomActivities).toHaveLength(6);for(const a of classroomActivities)expect(a.options[a.correct-1]).toBeTruthy();expect(classroomActivity(0)).toBeUndefined();expect(classroomActivity(7)).toBeUndefined()})
 it('opens 15 minutes early and expires 15 minutes after the end, excludes cancelled and shared orientation',()=>{expect(classroomOpen(c,starts-16*60000)).toBe(false);expect(classroomOpen(c,starts-15*60000)).toBe(true);expect(classroomOpen(c,starts+105*60000)).toBe(false);expect(classroomOpen({...c,status:'cancelled'},starts)).toBe(false);expect(classroomOpen({...c,shared_orientation:true},starts)).toBe(false)})
 it('counts only eligible unique respondents for the selected round',()=>{const r={id:'r',class_id:'c',stage:1,opened_at:'',closed_at:null};expect(summarizeAnswers([{user_id:'a'},{user_id:'b'}],[{round_id:'r',user_id:'a',choice:2,confidence:'need_help'},{round_id:'r',user_id:'a',choice:2,confidence:'need_help'},{round_id:'other',user_id:'b',choice:2,confidence:'ready'},{round_id:'r',user_id:'c',choice:2,confidence:'ready'}],r)).toEqual({eligible:2,responded:1,correct:1,help:1})})
})
