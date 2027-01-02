# ROOT hybrid learning tutor

## Live free layer
Every approved learner has the guided tutor, including minors. Week 1 includes six mission topics and three help modes. The tutor recommends the first incomplete mission from actual marked progress; it never unlocks lessons or alters submissions, marks, certificates, or attendance. Learners may download a plain-text guide for offline revision. No authenticated pages are cached, and official submissions still require connectivity.

## Optional external AI pilot (disabled by default)
- Vercel AI Gateway, live catalog model openai/gpt-4.1-mini. API calls are server-side only. No additional dependencies.
- Only fixed mission and help-type identifiers are accepted. The server constructs a short, static curriculum prompt. No learner identifiers, age, code, chat, reflection, credentials or arbitrary free text go to the external model. No tools, external links or execution; output is plain text, bounded and screened. AI may be incorrect; review suggestions.
- Initially only active adult learners with an approved application can request live AI. Minors use free guides until a separate safeguarding and provider review. The database validates active enrollment and all preceding mission passes.
- Each learner can reserve up to three calls per CAT day, with 30 reservations per academy per day. A DB transaction locks the configuration row and reserves before calling the service. Each call is at most 220 output tokens, 10 seconds, no automatic retry. Failed calls consume reservations to prevent retry abuse. The system retains quota counts only, prunes counts older than 30 days when reservations occur, and does not store AI dialogue.
- Quota database configuration is empty by default; no external requests can succeed until both the database secret and environment are configured.

## Activation checklist (founder approval required)
1. Review the Vercel AI Gateway model terms, usage and billing with the founder. Confirm an explicit spending cap, no automatic top-up if possible, and create a dedicated API key with its own budget. A provider budget is additional protection, not a guarantee of zero cost.
2. Create a random 32+ character quota secret in a secure server-side environment. Store it as ACADEMY_TUTOR_QUOTA_SECRET in Vercel production, never in public variables, frontend source, or chat. Insert only its SHA-256 hash into private.tutor_config (id=true, secret_hash); the hash is not a substitute for the secret.
3. Store the dedicated gateway key as AI_GATEWAY_API_KEY in Vercel production. Set ACADEMY_AI_TUTOR_ENABLED=true only after the other settings and database migration are verified.
4. Redeploy and make a single approved adult-account request. Verify returned response, quota and actual provider usage. Check the minor account has no AI button, and direct calls are denied.
5. To immediately stop external calls, disable ACADEMY_AI_TUTOR_ENABLED and redeploy; revoke the Gateway key and/or remove the quota config row if necessary. Free tutoring remains usable.

## Tests
Run npm run typecheck and npm test. Tests cover fixed prompt validation, safe output fallback, no retries, progress recommendations, secret-gated quota, adult and active enrollment checks, mission locking, per-user/global bounds and RLS. AI provider tests are mocked; no credits were used.
