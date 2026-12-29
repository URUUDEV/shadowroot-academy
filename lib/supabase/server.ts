import 'server-only'
import {createServerClient} from '@supabase/ssr'
import {cookies} from 'next/headers'
export function configured(){return !!(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)}
export async function supabase(){
  if(!configured()) throw new Error('Supabase configuration is required.')
  const store=await cookies()
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{
    cookies:{getAll:()=>store.getAll(),setAll(values){try{values.forEach(({name,value,options})=>store.set(name,value,options))}catch{/* Proxy handles refresh in server components. */}}}
  })
}

// Provider settings are public project capabilities, never user/session data.
export async function googleProviderEnabled(){
 if(!configured())return false
 try{
  const response=await fetch(new URL('/auth/v1/settings',process.env.NEXT_PUBLIC_SUPABASE_URL!),{headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!},next:{revalidate:60},signal:AbortSignal.timeout(2500)})
  if(!response.ok)return false
  const settings=await response.json()
  return settings?.external?.google===true
 }catch{return false}
}
