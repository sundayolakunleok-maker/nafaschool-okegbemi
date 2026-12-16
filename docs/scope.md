# NafaSchool Project Scope and Success Criteria

**Project:** NafaSchool School Fee Management System
**School:** Complexe Scolaire Les Palmiers, Pikine, Senegal
**Primary user:** Mariama Diallo, School Administrator
**Project owner:** Sunday Okegbemi
**Course:** MIT 624 AI-Powered Software Development
**Date:** 16 December 2026

## 1. User and problem

Mariama Diallo administers school fee records for approximately 380 pupils. She needs a dependable way to register pupils, record school-fee payments and check outstanding balances.

Manual or disconnected records can lead to calculation mistakes, duplicate payment entries and delays when checking what a family still owes. The school also operates with limited resources, low-cost phones and unreliable mobile data.

NafaSchool provides a simple fee-management application backed by a central PostgreSQL database. The server validates payment requests and calculates balances so that the browser or mobile client cannot determine or alter the authoritative financial result.

## 2. Project scope

The project includes:
- Pupil registration with guardian contact details.
- School fee schedules and installment information.
- Recording validated cash and mobile-money payment entries.
- Server-side payment validation and overpayment prevention.
- Idempotency protection for safe retries.
- Retrieval of authoritative pupil fee balances.
- Clear application feedback for loading, success and error conditions.
- Automated tests, build checks and documented development controls.

The project uses a TypeScript backend, PostgreSQL database and mobile-facing application components. The architecture is a layered monolith suited to a small school and a single primary developer.

## 3. Three measurable success criteria

### Criterion 1: Accurate payment recording

For every accepted payment request, the server must validate the pupil, fee schedule, amount and payment method. It must reject invalid payments and prevent the total paid from exceeding the scheduled fee. Repeated requests with the same idempotency key must not create duplicate payment records.

**Evidence:** Payment-rule tests, route tests and database-backed integration tests using a separate disposable test database.

### Criterion 2: Correct balance retrieval

For a valid pupil and fee schedule, the balance endpoint must return the server-calculated total fee, amount paid, outstanding balance and installment information. The displayed balance must reflect the server response rather than a client-side calculation.

**Evidence:** API tests, mobile screen verification and a recorded demonstration using test data.

### Criterion 3: Reliable and reviewable changes

Every proposed code change must be reviewed and checked through the documented quality process. The automated quality gate must pass the required tests, TypeScript checks, production build and dependency security audit before a change is accepted.

**Evidence:** GitHub pull request history, successful and failed Actions runs, test reports, dependency audit results and review records.

## 4. What this project does not build

The current project does not include:
- A live bank or mobile-money payment gateway.
- Automatic verification of real mobile-money transactions.
- SMS or WhatsApp payment receipts.
- Payroll, accounting, attendance or examination management.
- Parent self-service accounts or a public student portal.
- Multi-school tenancy or a large enterprise microservices architecture.
- A guarantee of uninterrupted service where internet connectivity is unavailable.
- A full production mobile application rollout to all families.

Mobile-money verification remains a mock or development capability. Payment records must not be presented as independently confirmed by a real payment provider.

## 5. Definition of done

The project is considered ready for its academic capstone demonstration when:

1. A fresh clone can be configured by following the README without relying on undocumented local setup.
2. Pupil registration, payment recording and balance retrieval work end-to-end against a separate test database.
3. Payment validation, overpayment protection and idempotency are verified by automated tests.
4. The mobile-facing screen presents server results and handles loading, success and error conditions honestly.
5. Tests, TypeScript checks, production build and dependency audit have been run and their results retained.
6. Scope, AI-use policy, DORA measures, decision records and review evidence are documented.
7. Known limitations, untested areas and risks are disclosed in the governance artifact and walkthrough.
8. The accountable developer has reviewed the final changes and approved the demonstration release.

**Important boundary:** Academic completion and a successful demonstration do not by themselves establish readiness for unrestricted production use with real pupil or payment records.
