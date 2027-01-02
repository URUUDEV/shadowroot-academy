# Evidence-based skill tree
The learner skills page shows six required Week 1 missions and seven later weekly projects. A task contributes once when its existing saved completion flag is true. Failed attempts, attendance and elapsed time do not award extra credit. Task completion is not an instructor assessment.

The first prerequisite-ready mission can be opened; the remaining missions are locked until earlier work passes. Weekly tasks require all foundation missions and prior weekly passes, plus a published lesson returned by existing Supabase RLS. Only eligible, published tasks receive a link. The server continues enforcing its own gates.

Eight achievements are derived from existing records, without a new table or write permission. Instructor-verified foundation requires all six missions plus a mastered rubric of at least 75/100 and safety confirmation; it is not awarded solely by automatic marking. Course evidence complete requires all thirteen evidence checks, and is not a certificate. No XP, leaderboard, invented dates or payment state is introduced. If records cannot be read, the screen reports unavailability instead of zero progress.

Instructor skills view groups active learners by existing programme and shows first unfinished task, mission/project counts, earned achievements and review status. Expanded detail uses existing evidence; instructors can continue to existing assessment pages. No learner roster is exposed to learners.

## Checks
- Blank learner can see only Mission 1 link and no earned achievements.
- A failed task shows retry; repeated attempts do not increase counts.
- Later weeks stay locked or awaiting release as appropriate.
- Review with a low score or missing safety cannot verify mastery.
- All project checks do not automatically award instructor mastery or issue a certificate.
- Compare signed-in learner and instructor pages at desktop and mobile widths.
