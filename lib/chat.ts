export const CHAT_SELECT='id,learner_user_id,sender_label,body,created_at,hidden_at'
export const CHAT_LIMIT=100
export const CHAT_MAX=1500
export const chatReasons={harassment:'Harassment or bullying',personal_info:'Personal information',unsafe:'Unsafe request or content',other:'Other concern'} as const
export type ChatMessage={id:string;learner_user_id:string|null;sender_label:string;body:string;created_at:string;hidden_at:string|null}
export type ChatReport={id:string;message_id:string;reason:keyof typeof chatReasons;created_at:string;resolved_at:string|null}
export function chatEligible(programme:string,age:string,guardian:boolean){return programme==='free'&&(age==='adult'||(age==='under18'&&guardian))||programme==='private'&&age==='adult'}
