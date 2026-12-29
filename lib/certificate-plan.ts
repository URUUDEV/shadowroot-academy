type Mission={step:number,completed:boolean}
type Week={week:number,completed:boolean}
export function awardReadiness(missions:readonly Mission[],weeks:readonly Week[]){
 const missionCount=[1,2,3,4,5,6].filter(step=>missions.some(m=>m.step===step&&m.completed===true)).length
 const weekCount=(missionCount===6?1:0)+[2,3,4,5,6,7,8].filter(week=>weeks.some(w=>w.week===week&&w.completed===true)).length
 return {missions:missionCount,weeks:weekCount,readyForReview:missionCount===6&&weekCount===8}
}
