-- Owner-managed invitations. No public listing, insertion, or updates.
create table private.instructor_invitations (
 email text primary key check (email=lower(trim(email)) and length(email) between 3 and 254),
 invited_at timestamptz not null default now(),
 expires_at timestamptz not null check(expires_at>invited_at),
 accepted_at timestamptz,
 accepted_by uuid references auth.users(id),
 revoked_at timestamptz,
 check((accepted_at is null)=(accepted_by is null))
);
alter table private.instructor_invitations enable row level security;
revoke all on private.instructor_invitations from public,anon,authenticated;
create function private.claim_instructor_invitation() returns boolean
 language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); verified_email text; found_email text;
begin
 if uid is null then return false; end if;
 select lower(trim(email)) into verified_email from auth.users
  where id=uid and email_confirmed_at is not null and not is_anonymous;
 if verified_email is null then return false; end if;
 if exists(select 1 from public.instructors where user_id=uid) then return true; end if;
 select email into found_email from private.instructor_invitations
  where email=verified_email and accepted_at is null and revoked_at is null and expires_at>now()
  for update;
 if not found then return false; end if;
 insert into public.instructors(user_id) values(uid) on conflict(user_id) do nothing;
 update private.instructor_invitations set accepted_at=now(),accepted_by=uid where email=verified_email;
 insert into public.audit_events(actor_id,action,subject_id) values(uid,'instructor.invitation_accepted',uid);
 return true;
end;$$;
revoke all on function private.claim_instructor_invitation() from public,anon,authenticated;
grant execute on function private.claim_instructor_invitation() to authenticated;
create function public.claim_instructor_invitation() returns boolean
 language sql security invoker set search_path='' as $$select private.claim_instructor_invitation();$$;
revoke all on function public.claim_instructor_invitation() from public,anon,authenticated;
grant execute on function public.claim_instructor_invitation() to authenticated;
