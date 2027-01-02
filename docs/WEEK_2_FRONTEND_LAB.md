# Week 2: Make TaskHub interactive

## Instructor release
The Week 2 lesson stays a draft until an MFA-verified instructor explicitly reviews and publishes it in Lesson Studio. Learners must have completed all six Week 1 missions. The separate free/private enrolment and class access rules are unchanged. The planned curriculum week begins 11 January 2027; the actual meeting time is not scheduled by this change.

- Instructor teaching script: /instructor/materials#week-2
- Review/publish draft: /instructor/lessons?week=2
- Review submissions: /instructor/lessons?week=2&view=feedback
- Learner lab: /learn/week/2 (requires release and completion)

## Preview design
HTML goes through inert template parsing and an allowlisted node projection. Only simple text and safe tag metadata are copied. Style rules allow only simple selectors and bounded properties; no external URLs, imports, arbitrary attributes or overlays. JavaScript text is parsed into a fixed one-click/textContent instruction, never evaluated or executed. React renders the resulting text and styles. The preview supports wide/narrow views and reset. This is a constrained educational simulator; test general JavaScript on reviewed local source. The three files can be downloaded independently, along with test notes. Unsaved source is not retained on navigation.

## Marking
Week 2 uses existing private server-side marking with a new structured evidence check: version 1 JSON, three bounded source strings, and test notes. The scoring formula and official quiz remain unchanged. A passed structure is not proof of functional code, and an instructor should inspect the three files and ask the learner to demonstrate. Future weeks retain their original evidence requirements. Migration refuses to change Week 2 after release or submission. The improved draft is recorded in WEEK_2_LESSON_CONTENT.json; existing quiz and answer key are preserved.

## Security and QA
- Run npm run typecheck and npm test.
- The local suite verifies unknown HTML nodes, untrusted attributes and CSS URLs are ignored; invalid or duplicate element IDs cannot bind; arbitrary JS is rejected; valid restricted syntax binds; source sizes are capped; direct unstructured Week 2 submission cannot pass; publication and Week 1 prerequisites remain mandatory.
- Authenticated smoke test: review draft with MFA, do not publish until intended. After publication and completion of prerequisites, open Week 2, edit the three files, click and reset, inspect narrow view, download each file, submit genuine notes/reflection, and review only that learner's submission. The current release does not include signed-in browser or functional visual regression tests.
