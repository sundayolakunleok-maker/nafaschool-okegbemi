# Decision Record #4: Isolated Database Testing and Reproducible Verification

**Project:** NafaSchool School Fee Management System
**Date:** 17 December 2026
**Status:** Accepted

## 1. Context

NafaSchool requires database-backed tests for payment creation, duplicate prevention, installment rules, balance calculations and concurrent payment attempts.

The integration-test helper uses TRUNCATE to reset test records. Running these tests against production or a database containing important records would create a risk of data loss.

Remote Neon database response times also vary. Earlier test timeout settings were insufficient under some conditions.

## 2. Options Considered

### Option A: Use the production database

Rejected because automated tests clear and recreate test records, creating an unacceptable risk to real school financial records.

### Option B: Use only mocked or local route tests

Rejected as the only testing strategy because mocked tests cannot fully demonstrate PostgreSQL transaction behaviour, database constraints and concurrent payment handling.

### Option C: Use a separate disposable Neon testing branch

Selected because it provides real database-backed verification while keeping production records separate from automated test operations.

## 3. Decision

Use a dedicated disposable Neon testing branch through TEST_DATABASE_URL.

The test helper must keep TEST_DATABASE_URL separate from DATABASE_URL. Database-backed integration tests must never run against production.

The final test command uses:

- 90 seconds per individual test.
- 45 seconds for setup and cleanup hooks.
- Sequential test-file execution using --no-file-parallelism.

## 4. Consequences

**Positive consequences:**

- Real PostgreSQL integration tests can be executed on a disposable branch.
- Payment transactions, idempotency and concurrent payment behaviour receive database-backed verification.
- Developers can reproduce the test process using the README instructions.
- Production data remains separate from destructive test operations.

**Trade-offs:**

- Integration tests require network access and a configured test database.
- Test execution takes longer than isolated unit testing.
- The disposable testing branch must be maintained.
- The current GitHub Actions workflow does not execute the database-backed integration test file.
- The test helper clears its test tables using TRUNCATE.

## 5. Verification Evidence

During Task 4:

- The dedicated nafaschool-testing Neon branch was confirmed.
- All 17 database integration tests passed in the fresh clone.
- All 140 automated tests passed in the fresh clone.
- All 140 automated tests passed in the original project.
- Backend build checks passed.
- Mobile TypeScript checking passed in the fresh clone.

The initial application migrations have not yet been verified against a separate empty application database.

## 6. Accountability

The accountable developer is Sunday Okegbemi.

The developer must verify database targets before testing, retain test evidence and ensure that production records are not exposed to destructive integration-test operations.
