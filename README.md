# Shadowroot TaskHub — Cohort Launch Edition

Independent Next.js application, preserving the existing TaskHub demo and dark charcoal/emerald styling. This is a **candidate for staging**, not a live production system. The public demo intentionally uses fictional data and browser-local storage; the authenticated learning record is stored separately in Supabase.

## Run locally
1. Node.js 24+ and npm. `npm ci`.
2. Copy `.env.example` to `.env.local`. Without Supabase, the landing page and fictional demo work, but account actions and protected routes fail closed.
3. `npm run dev` — open http://localhost:3000.
4. `npm run typecheck`, `npm test`, `npm run build`.

## Connect a dedicated staging Supabase project
Do not run the migration against an unrelated Shadowroot database. Create a dedicated new Supabase project and use its SQL editor to apply the initial migration once. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_APP_URL to the correct values. Never add a service role key to the browser or repository.

Enable email confirmation and configure the site URL and the exact allowed /auth/confirm redirect. Configure the email confirmation template to use the documented PKCE token-hash link for server-side verification, with type=email. Verify delivery using a fictional staging account. For launch, establish email delivery limits and configure a transactional email provider if needed.

After you create and verify your own instructor account, use the Supabase SQL editor as the database owner:
```sql
-- Replace the placeholder with your VERIFIED Auth user UUID, not a display name.
insert into public.instructors(user_id) values ('00000000-0000-0000-0000-000000000000');
```
Sign in, enroll an authenticator or verify an existing factor, then access /instructor. Staff identity is stored in a protected database table, not user-editable metadata. The MFA setup QR is displayed to the authenticated instructor only.

## Launch features (implemented)
- Landing, account signup/signin and email confirmation route.
- Applicant profile, programme choice, dated agreement acceptance, pending status.
- Downloadable private application PDF and post-approval enrollment confirmation.
- Instructor review: approval, waitlist or request information; separate manual verification of guardian approval. Ten active free seats enforced in a serialized database transaction.
- Separate programme assignment and individual submission isolation, protected by Supabase RLS and server-side checks.
- Week 1 ROOT missions, HTML playground, local progress and sample task board reused from earlier prototype. Public fictional demo progress is local; the authenticated embedded lab runs in an opaque sandbox and retains practice only in memory. Official reflection/code evidence is saved to the learner's account.
- Instructor can read approved role-protected records and evidence. Instructor MFA is required to review.
- Audit events for enrollment decisions. PDFs use per-request authenticated access and no-store response headers.

## Before real learner launch
- Deploy **staging only** first; configure Supabase, Vercel environment variables, Auth URLs and email provider.
- Run the migration in staging, inspect Supabase advisors and test full account sign-up, email verification, instructor MFA, learner approval, private PDF downloads, and evidence submission on real Supabase. Test two unrelated fictional student accounts, free and private, plus pending and minor applicants.
- Review existing guardian consent / privacy and safeguarding docs and establish actual verification, support, retention and correction procedures before real minors use the system. The initial form is a draft process, not a full consent collection platform; no guardian data collected online. Instructor confirms offline consent only after actual verification.
- Set application rate limits and CAPTCHA/abuse protections at auth/provider level; document storage, backup/restore, password recovery, session revocation and incident reporting. These live controls are not implemented or configured by this initial commit.
- Do not expose real records until checks pass; keep the existing private prototype available meanwhile.
- Manual review of private lesson capacity and terms, no payment collection.
- Add instructor publishing, scheduling, announcements, help desk, feedback, versioned document studio, and AI mentorship incrementally. The existing demo and first lesson are included; later lessons are not yet authored here.

## Testing
The eight tests in tests/admissions.test.ts run the actual migration against an in-process PostgreSQL implementation with simulated Supabase auth claims. They verify ownership, privilege boundaries, MFA guard, guardian requirement, cohort capacity and audited enrollment. Not a replacement for a live Supabase integration test. No real client/student information is present.

## Academy design and module update
- Original Academy flyer and identity artwork are used unchanged; the visual system uses the flyer’s black, white and bright green palette.
- Public landing page distinguishes orientation on 31 Dec 2026 from teaching starting Monday 4 Jan 2027. Later Monday dates on the learning path are proposed and future lesson content is marked planned.
- Learner modules: Overview, learning path, Week 1 concept check, mission-specific sandbox links, private Week 1 evidence, generic PDF handouts and private enrollment records.
- Instructor modules: overview, filtered admissions, enrolled learner registry, evidence review (code displayed as text), audit history and MFA.
- These modules use the existing schema and policies; no new migration, environment or authentication settings are required. Generic course handouts are static public files, not learner-specific records. The evidence and enrollment routes remain protected.
- The practice lab is still fictional and session-only within the sandbox; only explicitly saved evidence is an official record. Future lessons, personalized scheduling, and instructor grading/feedback are not yet implemented.

## Mastery and live class release
Apply `supabase/manual/02_learning_mastery_and_live_classes.sql` **once**, after the initial cohort launch migration, in the dedicated Academy database. Do not run it against another project. Until the migration is applied, official mastery and class modules show a setup message and fail closed.
- Six Week 1 missions unlock in order. The database calculates the score as the percentage of equally weighted passing checks; all checks are required. The five concept missions use the correct knowledge answer and minimum reflection length; the HTML mission uses five structural checks and a reflection. These are formative checks, not a complete parser or assessment of comprehension; instructors review saved code and reflections. Completed missions remain passed.
- The code workspace uses a sanitized, non-scripted HTML preview; no arbitrary user code execution, no external network requests, and no grading by the browser. Downloaded code is the student's raw HTML; inspect before opening in a regular browser.
- Active free and private users have distinct dashboards. Private learners can use independent guided missions, with separately scheduled individual meetings. PDF progress reports are private and uncached. Google Meet links are published by the MFA-authenticated instructor to either the free group or one private learner. The instructor must create the actual meeting in Google Meet and control admission.
- Weeks 2–8 are planned only: no content, release workflow or official scoring for them yet. Add content and instructor-controlled week release before enabling them.
- `tests/mastery.test.ts` checks migration, progression, direct write denial, MFA, and audience isolation locally. Verify on the live database using fictional accounts after applying the script.

## Lesson Studio
After the first two scripts, run `supabase/manual/03_lesson_publishing.sql` once in the dedicated Academy SQL editor. The script seeds a detailed Week 2 draft; only an MFA-authenticated instructor may save or publish lessons in order. Learners need active enrollment, all six Week 1 missions, and all previous weekly assignments passed to read or submit each later published lesson. Published content is immutable; answer keys remain in the private schema, and feedback is scoped to the learner and attempt version. The new in-app lesson and feedback notices are not email notifications. Later weeks are authorable in the studio but have no prewritten content yet. Progress PDFs include the weekly assignment results when migration 03 is available. No existing Week 1 scores or enrollment records are changed.
