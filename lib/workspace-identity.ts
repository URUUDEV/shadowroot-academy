export type WorkspaceIdentity={displayName:string;firstName:string;initials:string}
export function workspaceIdentity(value:unknown):WorkspaceIdentity|null{
 if(typeof value!=='string')return null
 const displayName=value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/gu,' ').trim()
 if(!displayName)return null
 const parts=displayName.split(' ')
 const firstName=parts[0]
 const initials=[parts[0],parts.length>1?parts[parts.length-1]:null].filter((p):p is string=>!!p).map(p=>Array.from(p)[0]?.toLocaleUpperCase()||'').join('')
 return {displayName,firstName,initials}
}
