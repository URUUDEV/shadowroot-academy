# Instructor learning analytics

The instructor-only page derives support recommendations from the existing Cohort 01 learning records. Authentication and MFA use the same requireInstructor function as other instructor routes; RLS remains authoritative. Only active learner IDs are used to scope the progress, assignment and rubric queries. The page fails closed if any necessary query fails.

Separate free and private dashboards show active learners, started work, six completed foundation checks, learners with practice actions, pending assessment/feedback items, topic-level counts and last saved task attempts (CAT). Topic counts use the latest saved result per learner and exclude not-attempted work from the pass/retry bars. No login, attendance, payment or age-based performance inference is made. Private learners receive individual-session suggestions, not shared-cohort advice.

Advisory follow-ups:
- A retry on the next available task produces one support action; at least two recorded attempts marks repeated retries. Passed attempts do not create a retry alert.
- Six foundation checks passed without a rubric produce an assessment action.
- An existing instructor assessment indicating further practice produces a review-existing-feedback action.
- A latest published assignment attempt without feedback produces a private feedback action.
- Lack of an attempt is informational, not failure; unpublished or locked tasks are not due.

The queue prioritizes repeated retries, then assessment and feedback work; these are teaching recommendations, not learner scores or eligibility decisions. Each action links directly to the existing authorized review workflow. No automatic message, grading change, attendance update, payment action or certificate approval is performed. Guarded messaging rules remain unchanged.

Suggested solo-founder routine: 5 minutes inspect retries, 10 minutes assess/give feedback, 5 minutes adapt the next class. Use authorized private feedback channels and guardian-supervised arrangements when required. Real records are not included in test fixtures.

Manual check: verify from a signed-in instructor account, compare counts against current saved evidence, test programme and follow-up filters, open review links, and review desktop/mobile layouts. Learners must be redirected away from the staff-only page.
