export const dynamic = "force-dynamic";
import {requireUser} from '@/lib/access'
import {redirect} from 'next/navigation'
import {Brand} from '@/components/shell'
import {MFA} from '@/components/mfa'
export default async function Security(){const {db,user}=await requireUser();const {data}=await db.from('instructors').select('user_id').eq('user_id',user.id).maybeSingle();if(!data)redirect('/workspace');return <div className="authshell"><div className="authhero"><Brand/><div className="eyebrow">Instructor security</div><h1>Verify your identity.</h1><p>Admissions and learner records are only available after authenticator verification. Keep enrollment secrets private.</p></div><MFA/></div>}
