type Mission={step:number,completed:boolean}
type Week={week:number,completed:boolean}
export function awardReadiness(missions:readonly Mission[],weeks:readonly Week[]){
 const missionCount=[1,2,3,4,5,6].filter(step=>missions.some(m=>m.step===step&&m.completed===true)).length
 const weekCount=(missionCount===6?1:0)+[2,3,4,5,6,7,8].filter(week=>weeks.some(w=>w.week===week&&w.completed===true)).length
 return {missions:missionCount,weeks:weekCount,readyForReview:missionCount===6&&weekCount===8}
}

export const CERTIFICATE_COLLECTION_FEE_ZMW=100
export type AwardRecord={award_name:string,fee_zmw:number,reviewed_at:string,paid_at:string|null,serial:string|null}
export function certificateState(ready:boolean,award:AwardRecord|null){
 if(!ready)return 'learning' as const
 if(!award)return 'review' as const
 if(award.fee_zmw===CERTIFICATE_COLLECTION_FEE_ZMW&&award.paid_at&&award.serial)return 'released' as const
 return 'payment' as const
}
