# Cohort 01 classroom readiness
## Instructor workflow
1. Open Instructor > Classroom readiness (previously Workload).
2. Filter Free cohort or Private mentorship, then use Needs follow-up.
3. Ask learners with incomplete checks to complete Getting Started. Do not treat self-confirmed checks as a grade or proof of consent.
4. Record orientation/class attendance only after checking the actual register. An unrecorded status is not absence; new enrollees who joined after orientation may use the catch-up PDF.
5. Open mission evidence and Week 1 assessment to give feedback; students see their own record on their dashboard.
6. For private learners, assign an individual plan and select their private audience before publishing a Google Meet link. A preselected learner is only used if they are an active private enrollment. No payment or approval status is changed in this sprint.
## Student workflow
The overview suggests a next action based on saved readiness, completed missions, individualized plan, instructor review and released lessons. These recommendations do not grant access, alter grades, mark attendance or change unlock rules. The catch-up PDF is available on the overview and Getting Started.
## Verification
No database migration or new dependency. Existing RLS and verified instructor checks remain in use. Run npm run typecheck and npm test. classroom-readiness.test.ts covers unique valid checks, cohort/audience separation, missing attendance, later enrollment and recommended next steps. teaching-workflows and learner-operations tests cover instructor MFA, owner access and write isolation. Authenticated UI acceptance: check one instructor, one approved free learner, one approved private learner; confirm filtered attendance, correct private audience and that each learner sees only their own feedback.
