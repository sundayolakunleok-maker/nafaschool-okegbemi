# NAFASCHOOL GOVERNANCE ARTIFACT

## MIT 624: AI-Powered Software Development

### Task 4: Governance, Assembly, and Walkthrough



**Project:** NafaSchool School Fee Management System

**School:** Complexe Scolaire Les Palmiers, Pikine, Senegal

**Primary User:** Mariama Diallo, School Administrator

**Project Developer and Accountable Owner:** Sunday Okegbemi

**Reporting Date:** 17 December 2026

**Repository:** https://github.com/sundayolakunleok-maker/nafaschool-okegbemi

**Working Branch:** `task4/governance-capstone`



---



# 1. Executive Summary



NafaSchool is a school fee management system developed for Complexe Scolaire Les Palmiers in Pikine, Senegal. The school serves approximately 380 pupils and requires a dependable way to register pupils, maintain guardian information, record school fee payments and calculate outstanding balances.



The project uses a TypeScript backend, PostgreSQL database and a React Native mobile-facing application. Its architecture follows a layered monolithic design intended to remain manageable for one developer and a school with limited financial and technological resources.



Task 4 brings together the project's architectural decisions, AI-use rules, security controls, engineering measurements, dependency reviews, testing evidence and known limitations.



The governance approach is based on three principles:



1. The human developer remains accountable for all accepted code and release decisions.

2. Financial calculations and payment validation remain under server-side control.

3. Claims about testing, security, deployment and operational readiness must be supported by evidence.



The project has undergone backend, route, unit, database integration and mobile TypeScript checks. The full automated test suite has achieved 140 passing tests in both the original working project and a fresh clone.



A successful academic verification does not by itself establish readiness for unrestricted production use with real pupil or payment records.



# 2. Project Scope and Success Criteria



## 2.1 Problem and User



Mariama Diallo administers school fee records for approximately 380 pupils. Manual ledgers and disconnected spreadsheets can lead to calculation mistakes, duplicate records and delays in checking outstanding balances.



NafaSchool aims to provide a centralised application for pupil registration, fee schedules, payment recording and balance retrieval.



## 2.2 Included Scope



The project includes:



- Pupil registration and guardian details.

- Termly school fee schedules.

- Cash and mobile-money payment recording capabilities, subject to the stated verification limitations.

- Server-side payment validation.

- Installment limits and overpayment prevention.

- Request ID idempotency for safe payment retries.

- Server-calculated outstanding balances.

- Honest screen states for loading, success, empty and error conditions.

- Automated testing and documented software development controls.



## 2.3 Excluded Scope



The project does not currently include:



- Examination or student grading management.

- School timetabling.

- Payroll or general accounting.

- SMS or WhatsApp messaging.

- Parent self-service accounts.

- Multi-school tenancy.

- Live bank or mobile-money gateway integration.

- Automated payment receipt delivery.



## 2.4 Measurable Success Criteria



**Criterion 1: Accurate payment recording**



The server must validate payment requests, reject overpayments and prevent duplicate records when the same request is retried.



Evidence: Payment-rule tests, route tests and database-backed integration tests.



**Criterion 2: Correct balance retrieval**



The backend must calculate total fees, amount paid, outstanding balance and installment information from PostgreSQL records.



Evidence: Balance endpoint tests and the mobile demonstration screen.



**Criterion 3: Reliable and reviewable software changes**



Changes must undergo human review and relevant quality checks before acceptance.



Evidence: GitHub pull request history, quality-gate results, dependency audits, build results and review records.



# 3. Architecture and Engineering Decisions



## 3.1 Selected Architecture



Decision Record #2 established a layered monolithic architecture using PostgreSQL.



The main components are:



- Client interface.

- API routes.

- Backend business logic.

- PostgreSQL database.



This architecture was selected because it provides centralised records, transaction support and a manageable development structure for one developer.



Microservices were not selected because their infrastructure and maintenance requirements would be unnecessary for the present school and project size.



## 3.2 Database Design



The database contains four main entities:



1. `guardians`

2. `pupils`

3. `fee_schedules`

4. `payments`



A pupil is associated with a guardian. Payment records reference pupils and fee schedules. Payment totals and outstanding balances are calculated by the server rather than accepted from the client.



## 3.3 Payment Integrity



The payment service implements:



- Positive whole-number payment validation.

- Payment method validation.

- Unique request identifiers.

- Duplicate-payment protection.

- Transaction handling.

- Pupil-row locking for concurrent payment attempts.

- Overpayment prevention.

- Installment limits.

- Exact-settlement requirements for the final permitted installment.



The current school fee configuration used in the demonstration is 90,000 XOF over a maximum of three installments.



## 3.4 Database Migration Sequence



The fresh-install database migrations are:



**Migration 000:** `migrations/000_initial_schema.sql`



Creates the original four database tables.



**Migration 001:** `migrations/001_payments_fee_schedule_id.sql`



Adds the payment-to-fee-schedule relationship, foreign key, supporting index and payment-method constraint.



Both migrations are intended for a new, empty application database. Migration 001 assumes that the payments table is empty.



They must not be rerun against an existing production database.



The initial database creation and migration instructions have been added to the README. The migrations have been created and reviewed locally but have not been executed against a separate empty application database as part of this verification.



# 4. AI Governance and Human Accountability



## 4.1 Approved Development Tools



The documented development workflow uses:



- OpenCode as the AI-assisted development environment.

- OpenRouter as the model access gateway.

- DeepSeek V3.2 as the selected development model.



Ollama was considered as a local alternative but was not configured as part of the project workflow.



## 4.2 Permitted AI Assistance



AI tools may assist with:



- Drafting and explaining code.

- Suggesting tests.

- Identifying potential defects.

- Reviewing implementation approaches.

- Preparing technical documentation.

- Suggesting debugging steps.



AI assistance does not replace human review or responsibility.



## 4.3 Confidential Information



The following information must never be submitted to hosted AI models:



- Pupil and guardian personal information.

- Identifiable payment records.

- Transaction references.

- API keys and access tokens.

- Database passwords and connection strings.

- Production database exports.

- Private environment files.



Synthetic or properly anonymised data must be used in development examples.



## 4.4 Human Review and Approval



The accountable developer is Sunday Okegbemi.



AI-generated changes must be reviewed before acceptance. Particular care is required for:



- Financial calculations.

- Payment recording.

- Database migrations.

- Transaction handling.

- Authentication and security boundaries.

- Data deletion.

- Error handling.



No AI agent may independently approve, merge or deploy changes.



The developer must understand the accepted code, inspect the Git diff and run relevant checks before approving a change.



## 4.5 AI Contribution Disclosure



AI-assisted pull requests must describe the actual tools used and the assistance provided.



The author must confirm that the accepted changes were reviewed and verified by a human.



# 5. Security and Risk Management



## 5.1 API Security



The backend requires an `API_KEY` of at least 32 characters when started through `src/server.ts`.



The public endpoint is:



`GET /health`



The pupil and payment routes require the `x-api-key` request header.



The application uses a timing-safe API-key comparison.



## 5.2 Remaining Security Limitations



The API-key mechanism does not provide:



- Individual user accounts.

- Role-based authorisation.

- Rate limiting.

- Audit logging.



These controls require additional implementation and verification before unrestricted public production use.



## 5.3 Database Safety



Development and test databases must remain separate from production.



The automated integration-test helper uses `TEST_DATABASE_URL` and refuses an exact match with `DATABASE_URL`.



The test helper creates its schema and clears its tables between tests using `TRUNCATE`.



Therefore, integration testing must use a dedicated disposable Neon branch or database.



Real school records must never be placed in the disposable test database.



## 5.4 Mobile Security



The private backend API key must never be embedded in the mobile application.



A secure mobile authentication mechanism is required before the mobile application can operate as a fully connected client of the protected backend.



# 6. DORA-Style Engineering Measurements



**Measurement period:** 19 November to 15 December 2026

**Source:** GitHub merged pull request history.



## 6.1 Repository Merge Activity



There were 13 merged pull requests during the measurement period.



| Week commencing | Merged pull requests |

|---|---:|

| 16 November 2026 | 3 |

| 23 November 2026 | 3 |

| 30 November 2026 | 4 |

| 7 December 2026 | 2 |

| 14 December 2026 | 1 |

| **Total** | **13** |



These figures describe repository merge activity. They do not establish 13 production deployments.



## 6.2 Pull Request Open-to-Merge Time



The median time from pull request creation to merge was:



**14 minutes 51 seconds.**



This is a measure of PR open-to-merge time, not the time from the first code change to production release.



## 6.3 Corrective Changes



Two corrective pull requests were identified:



**PR #9:** Improved pupil registration database error handling and added tests.



**PR #12:** Updated vulnerable Vitest and Vite dependencies.



PR #2 and PR #3 were part of a deliberate revert-and-restore demonstration and were not counted as production defect corrections.



The reported two corrective PRs are a count of identified corrective changes, not a complete measure of production incidents or software defects.



## 6.4 Recovery Time



A reliable median time to recover could not be calculated.



The reviewed records did not establish production incident start times and confirmed service-restoration times.



Recovery time is therefore reported as:



**Not measurable from the available incident records.**



Future operational records should include incident detection, mitigation and restoration timestamps.



# 7. Dependency and Licence Governance



## 7.1 Mobile Dependency Review



The Task 3 dependency and licence audit examined eight direct mobile dependencies.



| Dependency | Locked version | Declared licence |

|---|---:|---|

| expo | 58.1.3 | MIT |

| expo-status-bar | 58.0.6 | MIT |

| react | 19.3.0 | MIT |

| react-dom | 19.3.0 | MIT |

| react-native | 0.88.2 | MIT |

| react-native-web | 0.21.4 | MIT |

| @types/react | 19.3.3 | MIT |

| typescript | 6.0.3 | Apache-2.0 |



All eight direct dependencies were retained because each serves an identified application or development purpose.



No direct dependency was identified as unnecessary or suspect.



## 7.2 Security Audit Evidence



The earlier mobile dependency audit reported zero vulnerabilities at the high severity threshold.



The Task 2 dependency security update was recorded in PR #12.



The audit also retained a minimatch override to address a reported dependency vulnerability.



## 7.3 Licence Limitations



The direct dependency declarations have been documented.



However:



- The full transitive dependency licence review remains subject to confirmation.

- The course-approved licence allowlist must be checked against the lecturer's instructions.

- Registry maintainer listings do not independently establish real-world maintainer identity.

- Package licence declarations are not a legal opinion.



The project must not claim final licence approval until the required allowlist review is completed.



# 8. Testing and Quality Assurance Evidence



## 8.1 Original Project Verification



The original project completed the following checks:



| Verification | Result |

|---|---|

| Backend dependency installation | Successful |

| Backend build | Passed |

| Full automated test suite | 140 passed |

| Database integration tests | 17 passed |

| Mobile TypeScript check | Passed in fresh clone |

| Git formatting check | Passed |

| Test command exit code | 0 |



The full test suite includes:



- Payment-rule validation.

- Pupil registration.

- Fee balance retrieval.

- API authentication.

- HTTP error handling.

- Payment route behaviour.

- Mobile payment network tests.

- Mock mobile-money verification.

- Database-backed payment integration tests.



## 8.2 Fresh-Clone Verification



A separate temporary clone was created from the local Task 4 branch.



The following activities were completed:



1. Cloned the Task 4 branch into a separate temporary folder.

2. Installed backend dependencies using `npm ci`.

3. Built the backend successfully.

4. Installed mobile dependencies using `npm ci` inside `mobile`.

5. Ran the mobile TypeScript check successfully.

6. Configured the dedicated `nafaschool-testing` database branch.

7. Executed the database integration tests.

8. Ran the complete automated suite.



The final full test run reported:



| Result | Count |

|---|---:|

| Tests passed | 140 |

| Tests failed | 0 |

| Test files passed | 10 |



The successful fresh-clone test command used:



- `--testTimeout 90000`

- `--hookTimeout 45000`

- `--no-file-parallelism`



These settings were subsequently transferred into the original project.



## 8.3 Test Reliability Improvement



The earlier five-second default timeout was insufficient for remote Neon database integration tests.



A 20-second timeout also proved insufficient under some fresh-clone test conditions.



The final configuration provides:



- 90 seconds per test.

- 45 seconds for setup and cleanup hooks.

- Sequential test-file execution to reduce load on the remote test database.



The original project also achieved 140 passing tests using this configuration and exited with code 0.



Worker-cleanup warnings were observed during the original full test run. They did not produce failed tests or a non-zero exit status, but should remain an operational observation for future testing.



## 8.4 GitHub Actions Quality Gate



The existing GitHub Actions workflow includes:



- Selected unit and route tests.

- Backend production build.

- Backend dependency audit.

- Mobile dependency audit.

- Mobile production dependency licence inventory.

- Mobile TypeScript checking.



The workflow does not currently execute the database-backed integration test file or a full automated mobile UI end-to-end test.



A successful local integration test run must not be presented as proof that these tests run automatically in GitHub Actions.



# 9. Deployment and Mobile Integration Status



## 9.1 Existing Backend Deployment



The existing Task 2 Render backend deployment was deliberately left unchanged during Task 4 development.



No new production deployment was performed as part of this verification.



The production database was not used for integration testing.



## 9.2 Mobile Integration Limitation



The mobile API client currently uses:



`http://127.0.0.1:3001`



The backend defaults to port `3000`.



The mobile API client also does not currently send the required `x-api-key` header.



Consequently, the mobile application has not been verified as a fully integrated client of the protected backend.



A secure mobile authentication design and correct backend connection are still required.



The mobile screen's loading, success, empty and error states provide a basis for the demonstration. However, passing mobile unit tests and TypeScript checks does not establish full mobile-to-backend integration.



## 9.3 Mobile-Money Limitation



Mock mobile-money verification has been implemented and tested in the development code.



However, the current server entry point does not configure a live mobile-money verification provider.



No live payment gateway is connected.



A recorded payment must not be described as independently verified by a real financial provider.



# 10. Governance Evidence and Repository History



The Task 4 work is recorded in three local commits on:



`task4/governance-capstone`



| Commit | Description |

|---|---|

| `ed03de8` | docs: add Task 4 governance evidence and policies |

| `42c9dec` | feat(db): add initial schema migration and setup guide |

| `d7e6c24` | test: improve integration test reliability |



The governance evidence folder contains the following screenshots:



1. Merged pull request history.

2. PR #9 database error handling.

3. PR #12 dependency security update.

4. Successful Task 3 quality gate.

5. Blocked Task 3 quality gate.



The repository also contains:



- Project scope.

- AI-use policy.

- DORA measures.

- Task 3 carry-forward record.

- Architecture and data model documentation.

- Engineering decision records.

- Dependency audit.

- Payment API documentation.

- Initial database migration.

- README fresh-clone setup instructions.



**Repository status:** The three Task 4 commits have been verified locally. A push of the current Task 4 branch to GitHub has not yet been confirmed.



# 11. Outstanding Actions and Acceptance Conditions



The following items remain subject to completion or confirmation.



| Item | Current status |

|---|---|

| Governance documentation | Completed in local repository |

| AI-use policy | Documented |

| DORA-style measurements | Recorded with limitations |

| Fresh-clone backend installation | Verified |

| Fresh-clone mobile installation | Verified |

| Full automated tests | 140 passed |

| Backend build | Passed |

| Mobile TypeScript check | Passed |

| Database-backed integration tests | 17 passed |

| Initial application migrations executed on a new empty database | Not yet verified |

| Live mobile-money integration | Outstanding |

| Secure mobile-to-backend integration | Outstanding |

| Automated mobile UI end-to-end testing | Outstanding |

| Course-approved licence allowlist | Requires confirmation |

| GitHub branch protection and required checks | Requires verification |

| Task 4 governance walkthrough video | Outstanding |

| Personal reflection | Outstanding |

| Final portfolio and LMS submission | Outstanding |



## 11.1 Final Acceptance Conditions



Before presenting the project as fully ready for the Task 4 demonstration, the following must be addressed:



1. Confirm the final database setup procedure using a separate, empty application database.

2. Preserve evidence of the successful fresh-clone installation and test results.

3. Review the remaining mobile integration limitations.

4. Confirm the licence allowlist with the lecturer.

5. Verify the GitHub review and branch-protection settings.

6. Record the required Task 4 governance walkthrough.

7. Prepare the personal reflection.

8. Complete the portfolio and LMS submission.



# 12. Accountability and Final Statement



**Accountable developer:** Sunday Okegbemi

**Project:** NafaSchool School Fee Management System

**Course:** MIT 624 AI-Powered Software Development



The developer remains responsible for reviewing, testing, approving and maintaining the software.



AI-assisted development tools were used to support implementation, debugging, documentation and testing. They do not replace human accountability.



The project has demonstrated working payment validation, balance calculations, request idempotency, database transaction handling and a documented development quality process.



The recorded evidence includes three Task 4 commits, governance policies, engineering decision records, dependency review, fresh-clone verification and 140 passing automated tests.



Known limitations have been retained rather than presented as completed capabilities.



**Final governance position:** NafaSchool has a documented development governance process and has passed its recorded backend, database integration and mobile TypeScript checks. Further work is required before unrestricted production use, particularly around mobile authentication, live payment-provider integration, operational controls and full mobile end-to-end verification.



---



**Prepared by:** Sunday Okegbemi

**Role:** Project Developer and Accountable Owner

**Course:** MIT 624, AI-Powered Software Development

**Date:** 17 December 2026

# 13. Additional Governance Decisions and Disclosures

## 13.1 Decision Record #4

Decision Record #4 establishes the isolated database testing strategy adopted during Task 4.

The project uses a dedicated disposable Neon testing branch for destructive integration tests. The application database and test database are kept separate. The final test configuration uses a 90-second test timeout, a 45-second hook timeout and sequential test-file execution.

See `docs/decision-record-4.md`.

## 13.2 Actual AI Contribution Disclosure

AI assistance was used during NafaSchool development and documentation.

OpenCode, OpenRouter and DeepSeek V3.2 were used for AI-assisted software development tasks, as recorded in the model-selection and AI-use policies.

OpenAI ChatGPT was also used to support interpretation of test outputs, implementation planning, documentation review and governance preparation.

AI suggestions were not treated as independently approved changes. The accountable developer reviewed commands and accepted documentation, ran project checks and remains responsible for the final implementation, test results and release decisions.

## 13.3 Honest Harm and Risk Register

The system handles school and payment-related records. Incorrect operation could cause harm to pupils, guardians and school administrators.

| Potential harm | Possible effect | Current control or remaining action |
|---|---|---|
| Incorrect fee balance | A family could be asked to pay an incorrect amount | Server-side balance calculation and automated tests |
| Duplicate payment recording | A family could appear to have paid twice | Request ID idempotency and integration tests |
| Accepted overpayment | Incorrect financial records | Server-side overpayment and installment rules |
| Exposure of pupil or guardian data | Loss of privacy | Keep identifiable data and credentials out of hosted AI tools; further access controls required |
| Uncertain payment after network interruption | A parent could retry and create confusion | Reuse the original request ID and wait for server confirmation |
| False mobile-money confirmation | An unverified transaction could be treated as paid | Live provider verification is not configured; mock verification must not be presented as real provider confirmation |
| API credential exposure | Unauthorised access to protected routes | Do not place the private API key inside the mobile application |
| Database outage or poor connectivity | Delayed balance retrieval or payment recording | Honest error states and retry guidance; uninterrupted access is not guaranteed |

These controls reduce identified risks but do not eliminate them. Individual authentication, role-based permissions, rate limiting, audit logging, secure mobile authentication and operational monitoring remain required work.

## 13.4 Final Evidence Boundary

The recorded 140 passing automated tests demonstrate the tested behaviours under the recorded test configuration. They do not prove that every production scenario has been tested.

The mobile TypeScript check does not establish full mobile-to-backend integration. The database integration tests do not prove that the initial application migrations have been executed against a separate empty application database.

The existing Render deployment was deliberately left unchanged during Task 4 verification.
