# Shadowroot Academy — Certificate and coding workspace roadmap

## V1 launch (implemented)
- Six gated Week 1 missions, with a sandboxed HTML-only source editor in Mission 3.
- File import and download are local to the browser. Official submissions use the existing server-only marking and access checks. Later released weeks accept source and test evidence in the same editing UI, without code execution.
- Certificate readiness is derived from all six distinct Week 1 passes and all seven subsequent week passes. Instructor readiness views require the existing instructor authorization and MFA; learners can see only their own records. Automated results establish eligibility for review, not certification.
- Progress reports are downloadable today. No final certificate is issued by readiness alone.

## Planned award and approval (requires instructor approval of rubric and database migration)
Offer an academy-issued **Foundation in Secure AI-Assisted Full-Stack Development — Certificate of Completion** to free and private learners on equal competency criteria. It is not a professional cybersecurity certification, regulated qualification, accreditation, employment guarantee, or attendance-only award.

1. Eight weeks and six Week 1 missions must be passed; approved active enrollment is required.
2. Instructor reviews the capstone, a concise live or recorded explanation using approved arrangements, security decisions, test evidence, and Git history or equivalent local history. Minor learners need guardian-approved arrangements; no recording requirement.
3. Proposed rubric: project functionality 30%, independent understanding 25%, secure design/responsible AI 25%, testing/project history 20%. Proposed threshold 75/100, with no unresolved critical security or privacy issues. Instructor may request remediation.
4. Implement security-definer issuance RPC with authenticated instructor and AAL2 check, server-side active enrollment and complete progress check, explicit scored rubric and review notes, idempotent unique award per learner/cohort/type, random non-enumerable verification token, immutable issued date, and audit records. Revoke is a separately authorized audited action. No client-supplied name, role, award status or score can bypass review.
5. Learner-only PDF download after issue. Include reviewed name, academy name, course, completion date, certificate serial and private verification URL/QR. Store verified-name snapshot only after instructor confirmation. Public verification should expose no learner name by default (especially for minors); token confirms status and award/course only, with consent-based name sharing as a separate opt-in decision. Do not expose email, age, phone, or guardian records. No list endpoint. Revoked awards show invalid without revealing private review notes.
6. Test denial for unapproved, inactive, incomplete, other learner, AAL1 staff, repeated requests, and direct RPC access. Test revocation, unguessable verification, PDF authorization and data minimization. Never issue real certificates during testing.

## Next development sequence
- First verify admission and live student workflow, then gather learner feedback on Week 1.
- Week 2 guided HTML/CSS/JS instructions, self-contained practical exercises, test rubric and instructor draft publishing; don't run untrusted script in the LMS origin. Safe static preview now; later interactive code execution needs a separate isolated origin or disposable sandbox with network, CPU and time limits and no credentials.
- Instructor assessment queue and portfolio evidence workflow (GitHub private repo or offline equivalent; minor-friendly).
- Certificate award/revocation/verification implementation and PDF once review policy is approved.
