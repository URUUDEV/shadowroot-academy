# Week 1 learning coach — operations and checks

## Learner workflow
1. Open the next unlocked mission in Coding workspace.
2. Read the mission guide and attempt two distinct, fictional scenario questions. Retry until the explanation makes sense. These optional questions are formative, not stored, and do not affect unlocks or marks.
3. For Mission 3, run the safe HTML preview. For each missing visible check, reveal Think, Locate and Try hints individually. Make a small change and preview again. The coach never executes scripts or submits the learner's work.
4. Submit the required official task and reflection. The existing marking and prerequisite logic is unchanged.
5. Open My skills to inspect passed/practising/not-started mission evidence. Instructor mastery is shown separately; no badge or certificate is granted by this feature.

## Instructor workflow
Open Learner skills in the instructor dashboard (MFA required). Free and private learners are displayed in separate groups. Review unfinished mission evidence and prioritize help. Use the existing Week 1 assessment rubric to verify practical functionality, understanding, safety, independence and documentation; never infer competence from an automatic check alone.

## Deployment
No new database tables, credentials, environment variables or third-party AI services. The feature reads existing RLS-protected learning_progress and week_one_reviews tables. Future-week authored lessons retain their existing assignment and marking workflow; the new question bank and debugging coach are intentionally Week 1 only.

## Verification
- Run npm run typecheck and npm test.
- Signed-out visitors cannot open /skills or /instructor/skills.
- A learner can open only their own skills evidence. They cannot open the instructor skills view.
- An instructor without an AAL2 session must verify MFA before viewing /instructor/skills.
- An active learner cannot open a locked mission to access its practice questions.
- Try incorrect and correct practice answers; reset. No official score should change.
- Preview partial HTML, reveal hints, update the source, preview again; only missing visible checks should be listed.
- Check mobile layout and both private/free learner dashboards; verify assessment and score match the existing record.
