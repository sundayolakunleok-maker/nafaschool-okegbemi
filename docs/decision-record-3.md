# Decision Record 3: Honest Mobile Screen and Quality Gate

Date: 15 December 2026
Status: In progress

## Context
The NafaSchool mobile screen must show accurate balances under unreliable network conditions. A payment is successful only after server confirmation. The Task 2 API remains the authority for balances and payment records. The existing Render deployment must remain unchanged during Task 3 development.

## Screen decisions
The React Native screen provides idle, loading, success, empty and error states. It retrieves balances from GET /pupils/:id/balance. The client does not calculate the authoritative balance. An uncertain payment retry must reuse its original request ID.

## Payment integrity
The server validates payment amounts, rejects overpayments and enforces installment limits. The final permitted installment must settle the remaining balance exactly. Server-side mock mobile-money verification has been implemented and tested. A live provider integration has not been configured or tested. Provider secret keys must never be placed in the mobile app.

## D9 defect demonstration and correction
The D9 demonstration temporarily disabled the server-side overpayment guard on a separate development branch. The payment-rule tests detected the defect, including cases where overpayments were accepted.

The overpayment guard was restored, and regression coverage was strengthened. The final quality-gate run passed. Only the corrected implementation was merged into main through PR #13.

## Test pyramid

| Level | Coverage | Current status |
|---|---|---|
| Unit | Validation, overpayment, installment rules and mock mobile-money verification | Implemented and tested |
| Route | HTTP validation, payment handling and safe error responses | Implemented and passed in the quality gate |
| Integration | Real database transactions, balances and idempotency | Existing database tests require a dedicated disposable test database; not included in the current CI workflow |
| End-to-end | Full mobile UI behaviour under delayed or interrupted network conditions | Manual screen states tested; full automated mobile UI end-to-end test remains outstanding |

## Quality gate
The GitHub Actions workflow includes selected unit and route tests, backend build, backend and mobile dependency audits, mobile licence inventory generation and mobile TypeScript checking.

The quality gate passed on PR #13 before approval and merge. PR #13 was approved and merged into main on 15 December 2026.

The workflow does not run database-backed integration tests or a full mobile UI end-to-end test.

The licence inventory covers production dependencies. The course-approved licence list still needs confirmation before final licence approval can be claimed.

GitHub branch protection and mandatory status-check enforcement still need confirmation.

## Deployment and safety
No production deployment was performed as part of Task 3. No database-backed payment requests or inserts were made during the Task 3 verification described in this record. The existing Task 2 Render deployment remains unchanged.

## Remaining work
- Add safe integration testing using a dedicated disposable CI test database.
- Add automated mobile UI end-to-end coverage for interrupted network behaviour.
- Confirm the course-approved licence list with the lecturer.
- Confirm GitHub branch protection and required status-check configuration.
- Record the 3-5 minute degraded-network demonstration.
- Publish Task 3 documentation, video and evidence on the portfolio.
- Complete the LMS submission.

## Completion rule
Do not mark Task 3 complete until the required implementation, verified quality gate, D9 evidence, video and portfolio/LMS submission are available.
