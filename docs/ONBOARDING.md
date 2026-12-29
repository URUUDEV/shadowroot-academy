# Academy onboarding and owner-controlled instructor invitations

## Students
Use /login for email or Google. The learner application remains mandatory; Google sign-in only verifies identity, not cohort membership. After approval, confirmed programme and active enrollment determine the workspace. Guardians' consent is reviewed separately for minors.

## Instructors
Use /staff/register, not the student registration route. The Academy owner pre-approves the exact email in the private instructor_invitations table using the administration connection. Expiration is mandatory. Creating or verifying an Auth identity does not assign a role. The signed-in, verified email must match an unused, unexpired, unrevoked invitation. The acceptance operation consumes it and records an audit event. Normal authenticated users cannot issue or read invitations. After acceptance, the app redirects to /security and staff data remains inaccessible until AAL2. Consumed invitations cannot be reused after revoking instructor authorization. The owner must create an intentional new invitation.

If an identity already exists, sign in rather than recreate it. Its MFA factors remain associated with that identity; linking Google does not reset a verified factor. Use Supabase's administrator factor-removal operation if the original authenticator is inaccessible.

## Google OAuth configuration
1. In Google Cloud Console, configure the OAuth consent screen and create a Web application OAuth client.
2. Add the production origin https://shadowroot-academy-cyan.vercel.app and the authorized redirect URI https://gjggzxyedaltzshmhrrs.supabase.co/auth/v1/callback.
3. In the Academy Supabase project, enable Authentication > Providers > Google and save the OAuth client ID and client secret privately.
4. Under Authentication > URL Configuration, set the Site URL to the production Academy site. Allow these exact callback URLs:
   - https://shadowroot-academy-cyan.vercel.app/auth/confirm
   - https://shadowroot-academy-cyan.vercel.app/auth/confirm?flow=free
   - https://shadowroot-academy-cyan.vercel.app/auth/confirm?flow=private
   - https://shadowroot-academy-cyan.vercel.app/auth/confirm?flow=staff
5. If using Google Cloud testing status, add only authorized test accounts; publish the consent screen as appropriate before enrolling the general public. Never place the OAuth client secret in frontend variables or GitHub.
6. Check actual Google sign-in and safe routing on both entry pages. The Google button checks provider settings and stays disabled if Google is not configured or settings cannot be read.
