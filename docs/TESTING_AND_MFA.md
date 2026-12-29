# Shadowroot Academy — test-driven development and MFA
## Workflow for every change
1. Describe one observable behavior and its security boundary.
2. Red: write or update a test that reproduces the missing behavior.
3. Green: implement the smallest fix and run the focused tests.
4. Refactor: simplify only after green; re-run the focused tests.
5. Run `npm run verify` (type check, test suite, production build). Never deploy a failed test.
6. Review the deployment and use fictional test accounts for a live smoke test; do not use real minors' records.
Commands: `npm run test:mfa` focuses MFA and server access; `npm run test:watch` for local feedback. `npm run build` runs tests via prebuild, including in Vercel when using the standard npm build command.
## MFA flow
- Password sign-in authenticates the account, not instructor privilege.
- Server checks protected instructor membership and cryptographically verified JWT claims matching the user, requiring AAL2. Database RLS independently requires MFA and instructor membership for privileged operations.
- First-time setup: create a TOTP enrollment, scan privately, verify six digits; server sets the updated session cookies and checks verified claims before returning success.
- Interrupted setup: resume using a previously scanned QR, or remove only an unfinished TOTP and restart. Never unenroll a verified factor via this workflow. Supabase enforces its own factor removal authorization.
- Returning instructor: select a verified TOTP if multiple exist. A verified session need not repeat the challenge.
- Incorrect code, rate limit, expired session, lookup errors: show safe feedback and retain the security boundary. No secret or code belongs in logs, analytics, tickets, screenshots or chat.
- Lost verified authenticator: use the project owner's approved secure recovery process. Never weaken the role policy or set AAL2 manually; recovery must verify identity and follow provider-supported procedures.
## Live acceptance checklist (requires authenticated test accounts)
- [ ] First setup: scan QR, enter wrong code (denied), then valid code (instructor opens).
- [ ] Reload during setup: resume or discard only pending factor.
- [ ] Sign out, sign back in; direct instructor URL requires MFA; successful verification returns to the intended module.
- [ ] With AAL1, direct admissions and class routes/actions remain denied.
- [ ] A non-instructor with AAL2 still cannot operate instructor functions.
- [ ] Multiple verified TOTP factors: correct selected factor used.
- [ ] Free/private learner access boundaries and sequential missions remain intact.
- [ ] Progress PDF is own-record only; test actual download with each fictional enrolled learner.
- [ ] Cancel a fictional class and check the appropriate audience only.
Unit tests mock provider behavior; PGlite exercises the actual SQL policies under simulated claims. These do not prove live Supabase cookie, TOTP, email delivery or device behavior. Record live smoke-test results before declaring the release verified in production.

## Lesson publishing acceptance
Apply manual migration 03 after 01 and 02 in the dedicated database. In Lesson Studio, review and save the seeded Week 2 draft before choosing Publish. New weeks require content, assignment instructions, a security note, quiz, three choices and correct answer; the previous week must be published first. Visible content is immutable after publication to preserve fair marking. Active learners can read and submit only a published week for which all earlier work is complete. The automatic quiz (40), reflection length (30) and evidence length (30) checks are formative. Only instructors can read the answer key and provide private feedback on the specific latest attempt. The dashboard shows eligible lessons and feedback; notifications are in-app, not email. Test the entire workflow with fictional free and private learners before opening real records.

## Coordinated onboarding and MFA renewal
Public sign-up accepts only free or private student preferences. Neither user metadata nor a query parameter can request staff access. The owner must verify the person's identity and confirmed email, then privately provision the exact user ID in public.instructors using the project administration connection. No learner application or automated promotion is required. A verified staff account still must enroll and complete MFA before accessing instructor functionality. Role revocation removes the instructor row and preserves historical audit and class records.
MFA enrollment and verification now use the same scoped Supabase browser session so an unfinished enrollment is not subject to a change of network caused by server-side verification requests. After verification, a full navigation checks the upgraded JWT on the server before granting privileged access. If already verified but the original code fails, try a registered backup and automatic device time. For a lost/broken last factor, the project owner must use Supabase Auth's supported administrator factor-removal procedure against the verified account and then re-enroll. Never delete the user, disable MFA, expose an admin API key, or grant AAL2 manually. In a verified session, create and verify a replacement before retiring an older factor. The app checks that another verified TOTP exists before retirement; manage factors one at a time, not from concurrent tabs. The provider remains authoritative.
The public demo remains a locally saved ungraded simulation with a clear signup/dashboard link; the official workspace uses its own server-side marks. HTML preview checklist runs on sanitized inert markup. Real-authenticator verification, recovery, consent and enrolment still require live acceptance tests with authorized accounts.
