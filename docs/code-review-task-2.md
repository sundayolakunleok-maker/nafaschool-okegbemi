# NafaSchool Task 2 Code Review

**Project:** NafaSchool School Fee Management System
**Course:** MIT 624 AI-Powered Software Development
**Review type:** Developer self-review
**Review date:** 1 December 2026
**Reviewed commit:** 00f5273
**Related pull request:** [PR #7](https://github.com/sundayolakunleok-maker/nafaschool-okegbemi/pull/7)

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

The pupil balance and payment routes detect database connection and database busy errors.

They return HTTP 503 with a generic response:

`Service unavailable. Please try again later.`

Internal error details are logged rather than returned to API clients.

### Finding 6: Unexpected errors

**Status: Pass for payment and balance routes**

Unexpected errors in the payment and balance routes return HTTP 500 with a generic error message.

**Recommendation:**

Keep error responses consistent across all routes. The pupil registration route currently handles all caught errors as HTTP 503, so unexpected application errors should be distinguished from genuine database availability failures in a future improvement.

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

### Improvement: Neon integration-test connection

**Before:**

The earlier Task 2 test run reported 98 passing tests and 17 skipped database integration tests.

**Change:**

The test database helper was updated to configure the Neon WebSocket constructor explicitly using the `ws` package.

Commit: `00f5273`
Commit message: `fix: configure Neon WebSocket for integration tests`

**After:**

The complete test suite reported:

- 6 test files passed.
- 115 tests passed.
- 0 failures.
- 0 skipped tests.

This is a documented implementation improvement. It is not represented as a reviewer-requested change.

## 7. Test evidence

The complete test command was:

`node node_modules/vitest/vitest.mjs run --testTimeout=60000 --maxWorkers=1 --minWorkers=1`

Recorded result:

| Test file | Tests passed |
|---|---:|
| feeBalance.test.ts | 11 |
| httpError.test.ts | 22 |
| paymentRules.test.ts | 51 |
| payments.integration.test.ts | 17 |
| payments.route.test.ts | 4 |
| pupils.route.test.ts | 10 |
| **Total** | **115** |

Additional route tests verify HTTP 503 responses when the database is unavailable, including the pupil balance endpoint.

## 8. Review conclusion

The reviewed implementation demonstrates input validation, parameterised database queries, transaction handling, duplicate request protection, installment enforcement and database error handling.

The main outstanding security limitation is the absence of authentication and role-based authorisation on the payment endpoint.

The application should not be described as production-ready until that limitation and other deployment security requirements have been addressed.

**Review classification:** Developer self-review completed. Independent reviewer comments remain subject to reviewer confirmation.
