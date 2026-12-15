# Decision Record 3: Honest Mobile Screen and Quality Gate

Date: 15 December 2026
Status: In progress

## Context
The NafaSchool mobile screen must show accurate balances under unreliable network conditions. A payment is successful only after server confirmation. The Task 2 API remains the authority for balances and payment records. The existing Render deployment must remain unchanged during Task 3 development.

## Screen decisions
The React Native screen provides idle, loading, success, empty and error states. It retrieves balances from GET /pupils/:id/balance. The client does not calculate the authoritative balance. An uncertain payment retry must reuse its original request ID.

## Payment integrity
The server validates payment amounts, rejects overpayments and enforces installment limits. The final permitted installment must settle the remaining balance exactly. Server-side mock mobile-money verification has been implemented and tested. A live provider integration has not been configured or tested. Provider secret keys must never be placed in the mobile app.

## Test pyramid

| Level | Coverage | Current status |
|---|---|---|
| Unit | Validation, overpayment, installment rules and mock mobile-money verification | Implemented and tested |
| Route | HTTP validation, payment handling and safe error responses | Implemented; selected route tests pass |
| Integration | Real database transactions, balances and idempotency | Existing database tests require a dedicated disposable test database; not included in the current CI workflow |
| End-to-end | Full mobile UI behaviour under delayed or interrupted network conditions | Manual screen states tested; full automated mobile UI end-to-end test remains outstanding |

## Quality gate
The local GitHub Actions workflow includes selected unit and route tests, backend build, backend and mobile dependency audits, mobile licence inventory generation and mobile TypeScript checking.

The workflow has passed local formatting validation, but it has not yet been verified by a GitHub Actions run. The current workflow does not run database-backed integration tests or a full mobile UI end-to-end test.

The licence inventory covers production dependencies. The course-approved licence list still needs confirmation before final licence approval can be claimed.

GitHub branch protection must require the verified quality-gate status check before the work is considered ready for merge.

## Remaining work
- Verify the GitHub Actions workflow through an authorised pull request and CI run.
- Add safe integration testing using a dedicated disposable CI test database.
- Add automated mobile UI end-to-end coverage for interrupted network behaviour.
- Confirm the course-approved licence list with the lecturer.
- Configure the required GitHub status check.
- Demonstrate D9 on a separate branch, capture the failing quality-gate result, fix the defect on the same branch and merge only the corrected code.
- Record the 3–5 minute degraded-network demonstration.
- Publish Task 3 documentation, video and evidence on the portfolio.
- Complete the LMS submission.

## Completion rule
Do not mark Task 3 complete until the required implementation, verified quality gate, D9 evidence, video and portfolio/LMS submission are available.
