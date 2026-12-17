# NafaSchool
### A Simple and Reliable School Fee Management System

## 1. The Problem

Complexe Scolaire Les Palmiers is a low-cost private school located in Pikine, Senegal, with approximately 380 pupils. The school currently records school fee payments manually in paper ledgers and later transfers the information into spreadsheets.

This manual process creates problems with tracking payments, calculating outstanding balances, and reconciling cash and mobile-money transactions. Sometimes payments are lost or parents are incorrectly informed that they still owe school fees.

NafaSchool is designed to provide a reliable digital system for pupil registration, school fee management, payment recording, and automatic calculation of outstanding balances.

## 2. The User

The primary user of NafaSchool is Mariama Diallo, the school administrator of Complexe Scolaire Les Palmiers.

She is responsible for registering pupils and their guardians, setting termly school fees, recording payments, and monitoring outstanding balances.

The application is designed to be simple, reliable, and practical for a school with limited financial and technological resources.

## 3. Project Scope and Limitations

NafaSchool focuses on:

- Pupil registration and guardian information.
- Termly school fee schedules.
- Cash payment recording.
- Server-side payment validation.
- Automatic calculation of outstanding balances.
- Installment tracking and duplicate-payment prevention.

The application does not currently include:

- Student grading or examination management.
- School timetabling.
- SMS or WhatsApp messaging.
- Management of multiple schools.
- A parent self-service portal.
- Live mobile-money provider verification.
- Automated receipt delivery.

The main objective is to provide one reliable school fee management system that helps the administrator maintain accurate payment records and reduce errors in fee reconciliation.

## 4. API Endpoints (Development)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Public server health check |
| POST | `/pupils` | Register a pupil and guardian |
| POST | `/payments` | Record a payment |
| GET | `/pupils/:id/balance?feeScheduleId=1` | Retrieve a pupil's fee balance |

### Authentication

`GET /health` is public.

The pupil and payment API routes require the `x-api-key` request header when the application runs through `src/server.ts`.

Configure a private `API_KEY` containing at least 32 characters.

The API-key check uses a timing-safe comparison. However, it does not provide individual user accounts or role-based authorisation. Rate limiting and audit logging are also not implemented.

See [docs/payments-api.md](docs/payments-api.md) for the payment contract, validation rules, installment policy, database migration instructions and test details.

## 5. Fresh Clone and Local Setup

### Prerequisites

Before running NafaSchool, install:

- Git.
- Node.js 24.x (recommended). Node.js 22.12 or later in the 22.x series is also supported by the installed test dependencies.
- npm.
- A Neon PostgreSQL account with a dedicated development database.

### Clone the Repository

```powershell
git clone https://github.com/sundayolakunleok-maker/nafaschool-okegbemi.git
cd nafaschool-okegbemi
```

### Install Backend Dependencies

```powershell
npm ci
```

On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution restrictions prevent npm from running:

```powershell
npm.cmd ci
```

### Configure Environment Variables

Create a local environment file from the example:

```powershell
Copy-Item .env.example .env
notepad .env
```

Configure the following values in `.env`:

```text
DATABASE_URL=YOUR_DEDICATED_DEVELOPMENT_DATABASE_URL
API_KEY=YOUR_PRIVATE_RANDOM_SECRET_OF_AT_LEAST_32_CHARACTERS
```

For database integration testing, also configure:

```text
TEST_DATABASE_URL=YOUR_SEPARATE_DISPOSABLE_TEST_DATABASE_URL
```

`DATABASE_URL` is used by the application.

`TEST_DATABASE_URL` is used only by the automated database integration tests.

These must point to separate databases or Neon branches.

Never commit `.env`, database passwords, API keys or private connection strings. The repository's `.gitignore` excludes private environment files while allowing `.env.example`.

## 6. Prepare a New Application Database

These instructions apply only to a new, empty application database.

Open the Neon SQL Editor for your dedicated development database.

Apply the following migrations once, in this order:

**Migration 1**

```text
migrations/000_initial_schema.sql
```

This creates the four original database tables:

1. `guardians`
2. `pupils`
3. `fee_schedules`
4. `payments`

**Migration 2**

```text
migrations/001_payments_fee_schedule_id.sql
```

This adds the payment-to-fee-schedule relationship, foreign key, supporting index and payment-method constraint.

Migration 001 assumes the payments table is empty. Do not force the migration against existing financial records. Existing records must be reviewed and backfilled before applying the required constraint.

The application does not execute these migrations automatically. Apply each migration manually in the Neon SQL Editor.

### Create the Initial Fee Schedule

After both migrations have been applied successfully, create the initial fee schedule:

```sql
INSERT INTO fee_schedules
    (term, amount, installments_allowed)
VALUES
    ('2026-2027 First Term', 90000, 3);
```

This creates the initial school fee schedule of 90,000 XOF, payable in a maximum of three installments.

Fee schedules for other terms must be created through the database until a dedicated fee-schedule management feature is implemented.

**Important:** Do not apply the initial migration files to the existing production database or rerun them after successful application.

## 7. Build and Run the Backend

From the repository root, build the backend:

```powershell
npm run build
```

Start the development server:

```powershell
npm run dev
```

On Windows PowerShell, use `npm.cmd` when necessary:

```powershell
npm.cmd run build
npm.cmd run dev
```

The server listens on port `3000` by default. Configure the `PORT` environment variable to use another port.

The server refuses to start if `API_KEY` is missing or contains fewer than 32 characters.

### Check Server Health

With the server running, open another PowerShell window and execute:

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/health"
```

The expected response is:

```json
{
  "status": "ok",
  "service": "NafaSchool API"
}
```

### Register a Test Pupil

Use synthetic records for development testing:

```powershell
$headers = @{
    "x-api-key" = "YOUR_PRIVATE_API_KEY"
}

$body = @{
    name = "Test Pupil"
    class = "CM2"
    guardianName = "Test Guardian"
    guardianPhone = "+221700000000"
} | ConvertTo-Json

Invoke-RestMethod `
    -Method Post `
    -Uri "http://localhost:3000/pupils" `
    -Headers $headers `
    -ContentType "application/json" `
    -Body $body
```

### Record a Cash Payment

Use the pupil ID returned by registration and the ID of the fee schedule created earlier.

```powershell
$payment = @{
    pupilId = 1
    feeScheduleId = 1
    amount = 30000
    method = "cash"
    requestId = [guid]::NewGuid().ToString()
} | ConvertTo-Json

Invoke-RestMethod `
    -Method Post `
    -Uri "http://localhost:3000/payments" `
    -Headers $headers `
    -ContentType "application/json" `
    -Body $payment
```

The server validates the payment, enforces installment rules and calculates the updated balance.

### Retrieve the Pupil Balance

```powershell
Invoke-RestMethod `
    -Method Get `
    -Uri "http://localhost:3000/pupils/1/balance?feeScheduleId=1" `
    -Headers $headers
```

The balance is calculated by the server using PostgreSQL records. The client must not supply its own balance total.

The sample IDs above are illustrative. Use the IDs returned by your own test registration and fee schedule.

## 8. Automated Tests and Quality Checks

Run the complete backend and mobile-related test suite from the repository root:

```powershell
npm test
```

The test script allows up to 90 seconds per test and 45 seconds for setup and cleanup hooks. Test files run sequentially (--no-file-parallelism) to reduce load on the remote Neon test database.

Run the backend build:

```powershell
npm run build
```

The tests cover:

- Payment validation and installment rules.
- Overpayment prevention.
- Request idempotency.
- Pupil registration.
- Server-calculated fee balances.
- API authentication.
- Database error handling.
- Mobile payment network behaviour and demonstration tests.

### Database Integration Test Safety

Integration tests are skipped when `TEST_DATABASE_URL` is not configured.

When it is configured, the test helper creates the database schema from:

```text
tests/helpers/schema.sql
```

The test helper clears and reseeds the test tables between tests using `TRUNCATE`.

**Never point `TEST_DATABASE_URL` at the production database or any database containing records that must be retained.**

The helper rejects an exact match between `TEST_DATABASE_URL` and `DATABASE_URL`.

Use a dedicated disposable Neon branch or database for integration testing.

### GitHub Actions Quality Gate

The GitHub Actions workflow runs:

- Selected unit and route tests.
- Backend TypeScript build.
- Backend dependency security audit.
- Mobile dependency security audit.
- Mobile TypeScript checks.
- Mobile production dependency licence inventory.

The workflow does not run the database integration test file. Full database integration testing is performed locally against a dedicated test database.

## 9. Mobile Application Setup

The mobile application is maintained in the `mobile` directory and uses Expo with React Native.

From the repository root:

```powershell
cd mobile
npm ci
```

Start the Expo development server:

```powershell
npm start
```

On Windows PowerShell, use `npm.cmd` if required:

```powershell
npm.cmd ci
npm.cmd start
```

Other available commands include:

```powershell
npm run web
npm run android
npm run ios
```

### Current Mobile Integration Limitation

The current mobile API client in `mobile/src/api.ts` uses:

```text
http://127.0.0.1:3001
```

The backend listens on port `3000` by default. The mobile API client also does not currently send the required `x-api-key` header.

Therefore, the mobile interface has not been verified as a fully integrated client of the protected backend.

Do not use the current mobile demonstration screen for actual school payments. A secure mobile authentication mechanism and a correct backend connection must be implemented and tested before full mobile-to-backend integration can be claimed.

The backend server configuration also does not currently include a live mobile-money verification provider. The cash payment flow is the available payment path.

## 10. Security and Operational Limitations

- Do not send identifiable pupil, guardian or payment records to hosted AI services.
- Keep API keys, database passwords and private connection strings out of Git.
- The API-key check is not a replacement for individual user accounts or role-based authorisation.
- Rate limiting and audit logging are not implemented.
- Live mobile-money verification is not configured.
- Full mobile-to-backend integration has not been completed.
- Database integration tests must use a separate disposable test database.
- Passing automated tests does not by itself establish unrestricted production readiness.

NafaSchool is an academic software project and demonstration. Its production readiness must be assessed against the remaining security, operational and integration requirements.