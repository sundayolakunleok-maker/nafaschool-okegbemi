# Task 4 Carry-Forward Record

**Project:** NafaSchool School Fee Management System
**Course:** MIT 624 AI-Powered Software Development
**Previous task:** Task 3, Honest Screen and Quality Gate
**Current task:** Task 4, Governance, Assembly, and Walkthrough

## 1. Task 3 Lecturer Feedback

The lecturer reviewed Task 3 and gave permission to proceed to Task 4.

The feedback confirmed the following:

- The system architecture is well built.
- Security boundaries were explained, including the need to protect secret information.
- The proposed repository organization is appropriate.
- The need for server verification before recording payment results was explained.
- Overpayment protection and idempotency for safe retries were addressed.
- The eight-step Task 3 implementation plan was considered good.

No corrective changes were explicitly requested in the feedback.

## 2. Decisions and Controls Carried Forward

Task 4 will preserve the following decisions and controls:

1. Keep the layered monolithic architecture and PostgreSQL data model.
2. Keep the backend as the authority for payment validation and balance calculations.
3. Do not trust payment totals or balance calculations supplied by the client.
4. Preserve overpayment protection, installment rules and request ID idempotency.
5. Keep API keys, database credentials and other secrets outside source control and mobile application code.
6. Require human review and relevant tests before accepting AI-generated changes.
7. Retain the existing GitHub Actions quality gate and review its actual enforcement settings.
8. Keep the existing Task 2 Render deployment unchanged during Task 4 verification.

## 3. Items Requiring Verification in Task 4

The following are not assumed to be complete merely because Task 3 was approved:

- Database-backed integration tests using a separate disposable test database.
- Automated mobile end-to-end tests for interrupted network conditions.
- GitHub branch protection and mandatory status-check enforcement.
- The course-approved licence allowlist.
- A fresh-clone test of the complete documented setup and application workflow.
- Current security and dependency audit results.

Any item not verified will be reported honestly as outstanding or limited.

## 4. Accountability

The project developer remains responsible for reviewing changes, checking test results and approving merges. AI tools may assist with development, but they do not approve or accept changes.

**Accountable project developer:** Sunday Okegbemi

## 5. Task 4 Completion Principle

Task 4 will use repository history, test results, review records and walkthrough evidence to demonstrate how NafaSchool is governed and assembled. Claims will be limited to evidence that can be inspected and reproduced.
