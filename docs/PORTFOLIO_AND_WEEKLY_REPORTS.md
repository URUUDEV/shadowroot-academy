# Portfolio, weekly reports and private mentoring

## What has changed
- My portfolio aggregates existing saved mission 3 HTML, Week 1 project submission, and Weeks 2–8 assignment evidence. It does not create a public website, pull GitHub credentials, execute code, or fabricate project history. Downloads are plain-text evidence and reflection. Learners can use the existing Git guide to create a private repository on an eligible, guardian-approved account.
- Weekly reports are generated on request for programme weeks 1–8. They show the current saved result for that curriculum week and instructor-recorded attendance plus self-reported practice days within that calendar week (Monday–Sunday, CAT; Week 1 starts 4 January 2027). Orientation is outside Week 1; missing attendance is not recorded absence. A report is not an archived historical grade, code correctness verification, or certificate.
- Private mentors may fill empty fields with an editable starter plan. Existing content is preserved. A plan is not changed until the instructor explicitly saves it. The existing private-only database policies govern access; free learners cannot receive a private plan.
- Existing account, lesson publication, admission, MFA, grading, certificate, and Resend configurations are unchanged; no schema migrations or new credentials.

## Checks
Run npm run typecheck and npm test. The PDF test renders a full synthetic Week 1 report and verifies it is one page.

Authenticated smoke test:
1. As an active free learner, open /portfolio and /reports; inspect empty-state and download a PDF. Test a saved fictional project. The PDF must show only the current learner's records.
2. With a private learner, repeat these checks and open /mentorship. Verify the free class and private session rules remain unchanged.
3. As the MFA-verified instructor, open /instructor/plans. Fill blank fields, edit the plan, confirm populated fields were not replaced, then save only after reviewing. Check that only the assigned private learner sees the saved plan.
4. Sign out; portfolio and reports pages should redirect to login; report download should respond 401 and never be cached.
