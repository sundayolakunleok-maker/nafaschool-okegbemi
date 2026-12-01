# NafaSchool Task 2 Code Review

**Project:** NafaSchool School Fee Management System
**Course:** MIT 624 AI-Powered Software Development
**Review type:** Developer self-review and independent pull-request review
**Review date:** 1 December 2026
**Reviewed commit:** `a1c583b`
**Related pull requests:**
- [PR #7: Pupil Balance API](https://github.com/sundayolakunleok-maker/nafaschool-okegbemi/pull/7)
- [PR #9: Fix Pupil Registration Database Error Handling](https://github.com/sundayolakunleok-maker/nafaschool-okegbemi/pull/9)

## 1. Review scope

The review covers four areas:

1. Correctness
2. Security
3. Error handling
4. Data integrity

Files reviewed:

- `src/routes/pupils.ts`
- `src/lib/paymentRules.ts`
- `src/services/paymentService.ts`
- `src/routes/payments.ts`

## 2. Correctness review

### Finding 1: Fee balance calculation

**Status: Pass**

The GET `/pupils/:id/balance` endpoint:

- Validates the pupil ID and fee schedule ID.
- Checks that the pupil exists.
- Checks that the requested fee schedule exists.
- Aggregates payments for the specified pupil and fee schedule.
- Calculates the outstanding balance.
- Calculates installments used and remaining.

The query filters payments using both `pupil_id` and `fee_schedule_id`, preventing payments from another term from being included.

The outstanding balance is prevented from becoming negative through `Math.max(0, totalFee - totalPaid)`.

### Finding 2: Payment validation

**Status: Pass**

`validatePaymentInput()` checks that:

- The request body is a JSON object.
- Pupil ID, fee schedule ID and payment amount are positive safe integers.
- Payment method is either `cash` or `mobile_money`.
- Request ID is a non-empty string with a maximum length of 200 characters.

The payment rules also reject overpayments and enforce the selected Option C installment policy.

## 3. Security review

### Finding 3: Parameterised database queries

**Status: Pass**

The reviewed database queries use parameterised values rather than concatenating untrusted request data into SQL statements.

This reduces the risk of SQL injection.

### Finding 4: Missing authentication and authorisation

**Status: Requires attention**

The reviewed `POST /payments` route does not show authentication or role-based authorisation middleware.

This means the endpoint must not be treated as safe for unrestricted public access.

**Recommendation:**

Implement authentication and role-based authorisation before public deployment. Only authorised school personnel should be able to record payments.

This limitation is also documented in `docs/payments-api.md`.

## 4. Error-handling review

### Finding 5: Database connection failures

**Status: Pass**

The pupil balance, pupil registration and payment routes detect database connection or database busy errors.

They return HTTP 503 with a generic response:

`Service unavailable. Please try again later.`

Internal error details are logged rather than returned to API clients.

### Finding 6: Unexpected errors

**Status: Pass after correction**

Unexpected errors in the payment, pupil balance and pupil registration routes return HTTP 500 with a generic error message.

During developer self-review, the pupil registration route was identified as returning HTTP 503 for all caught errors. This incorrectly classified unexpected application errors as service unavailability.

The issue was corrected in PR #9:

- Database connection or busy errors return HTTP 503.
- Unexpected internal errors return HTTP 500.
- Generic responses prevent database details from being exposed to API clients.

Automated tests verify both outcomes.

**Independent review:** PR #9 was approved by `victory4110` before being merged into `main`.

## 5. Data-integrity review

### Finding 7: Transaction handling

**Status: Pass**

The payment service uses a PostgreSQL transaction:

- Begins the transaction.
- Locks the pupil record using `SELECT ... FOR UPDATE`.
- Checks existing request IDs.
- Calculates the current payment state.
- Applies installment rules.
- Inserts the payment.
- Recalculates the balance.
- Commits the transaction.

If an error occurs, the service attempts to roll back the transaction.

### Finding 8: Duplicate payment protection

**Status: Pass**

The payment service checks request IDs and compares the existing payment details with the new request.

The database unique constraint on `request_id`, together with `ON CONFLICT DO NOTHING`, provides additional protection against duplicate payment recording.

### Finding 9: Concurrent payments

**Status: Pass**

The pupil row lock serialises payment attempts for the same pupil. This helps prevent simultaneous payment requests from bypassing balance and installment checks.

## 6. Before-and-after evidence

### Improvement 1: Neon integration-test connection

**Before:**

The earlier Task 2 test run reported 98 passing tests and 17 skipped database integration tests.

**Change:**

The test database helper was updated to configure the Neon WebSocket constructor explicitly using the `ws` package.

**Commit:** `00f5273`
**Commit message:** `fix: configure Neon WebSocket for integration tests`

**After:**

The complete test suite subsequently passed all 115 tests across six test files, with no failures or skipped tests at that stage.

### Improvement 2: Pupil registration error classification

**Before:**

The `POST /pupils` route returned HTTP 503 for all caught errors, including unexpected internal errors.

**Change:**

During developer self-review, the error handling was corrected to distinguish database connection or busy errors from unexpected internal errors.

**After:**

- Database unavailable or busy: HTTP 503.
- Unexpected internal error: HTTP 500.
- Generic error responses protect internal database details.
- Automated tests cover both error conditions.

**Commit:** `fed9c90`
**Merge commit:** `a1c583b`
**Pull request:** [PR #9](https://github.com/sundayolakunleok-maker/nafaschool-okegbemi/pull/9)

**Independent review:** Approved by `victory4110` before merge.

This correction was identified during developer self-review and subsequently approved through independent pull-request review. It is not represented as a change requested by the reviewer.

## 7. Test evidence

The complete test command was:

`node node_modules/vitest/vitest.mjs run --testTimeout=60000 --maxWorkers=1 --minWorkers=1`

**Final recorded result after PR #9:**

| Test file | Tests passed |
|---|---:|
| feeBalance.test.ts | 11 |
| httpError.test.ts | 22 |
| paymentRules.test.ts | 51 |
| payments.integration.test.ts | 17 |
| payments.route.test.ts | 4 |
| pupils.route.test.ts | 12 |
| **Total** | **117** |

- Test files passed: 6
- Tests passed: 117
- Test failures: 0

The pupil route tests include coverage for database-unavailable and unexpected internal errors during pupil registration.

## 8. Independent review record

**PR #9:** Fix pupil registration database error handling

**Reviewer:** `victory4110`
**Review decision:** Approved
**Merge status:** Merged into `main`
**Merge commit:** `a1c583b`

The approval was recorded on GitHub before the pull request was merged.

## 9. Review conclusion

The reviewed implementation demonstrates input validation, parameterised database queries, transaction handling, duplicate request protection, installment enforcement and database error handling.

The main outstanding security limitation is the absence of authentication and role-based authorisation on the payment endpoint.

The application should not be described as production-ready until that limitation and other deployment security requirements have been addressed.

**Review classification:** Developer self-review completed, with independent pull-request approval recorded for PR #9.