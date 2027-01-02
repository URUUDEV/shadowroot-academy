import {AI_MODEL,AI_MAX_TOKENS,tutorPrompt,safeTutorOutput,type HelpTopic} from './tutor'
export async function requestTutorExplanation(step:number,topic:HelpTopic,key:string,call:typeof fetch=fetch){
 const messages=tutorPrompt(step,topic)
 if(!messages)return null
 try{
  const res=await call('https://ai-gateway.vercel.sh/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:AI_MODEL,messages,max_tokens:AI_MAX_TOKENS,temperature:0.3,stream:false}),signal:AbortSignal.timeout(10000),cache:'no-store',redirect:'error'})
  if(!res.ok)return null
  const raw=await res.json()
  return safeTutorOutput(raw?.choices?.[0]?.message?.content)
 }catch{return null}
}
