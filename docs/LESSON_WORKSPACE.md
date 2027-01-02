# Guided lesson workspace

Week 1 (six ROOT missions) and published Weeks 2–8 use the same three-section layout: Understand, Practice, Build & submit. The first section opens for new work; existing attempts and submission responses open the official results section. Students can revisit explanation and practice freely; switching local sections keeps the mounted editor and reflection. In-page drafts are not persisted across navigation or refresh. Download code before leaving.

The Week 1 mission navigator uses server-read progress and the existing nextStep function; locked missions have no link. Pages and server actions still require learner authorization, existing Supabase RLS and RPC checks. Practice checks do not mark official progress, and no new provider, database table or access role is introduced. Existing free/private separation and external AI eligibility remain intact.

The HTML preview uses the existing sanitized sandbox. Week 2 uses the existing restricted frontend simulator; later evidence editors are text-only.

## Acceptance checks

- New learner opens first accessible mission and sees Understand.
- Moving between sections retains text during that page session; code is not saved until official submission.
- In Mission 3, run safe preview, correct failed checks, download HTML, submit reflection and code.
- Failed submission returns to Build & submit with official error or score. Passed submission disables resubmission and links to the next authorized mission.
- Direct access to a locked mission redirects to the accessible mission; week releases continue to depend on RLS.
- Verify with a learner account on desktop and a 360px-wide mobile screen before class.
