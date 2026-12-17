# NafaSchool Task 4 Governance Walkthrough

## Screen-sharing narration script



**Target duration:** 9–10 minutes

**Format:** Screen-shared, single recording, with cuts only between sections.



### Opening: Introduction (45 seconds)



Good day. My name is Sunday Okegbemi, and this is my MIT 624 Task 4 presentation on NafaSchool, a school fee management system developed for Complexe Scolaire Les Palmiers in Pikine, Senegal.



The project addresses the challenges faced by Mariama Diallo, the school administrator, in registering pupils, recording payments and checking outstanding school fees.



In this presentation, I will explain the project decisions, AI governance, security controls, testing evidence, known limitations and future improvements.



### Question 1: Why Mariama, why this scope, and why these three success criteria? (1 minute)



**Show:** `docs/scope.md` and the NafaSchool application.



Mariama is our primary user because she manages school fee records for approximately 380 pupils.



The school has limited financial resources, inexpensive mobile devices and unreliable internet connectivity.



I deliberately restricted the project to pupil registration, guardian information, fee schedules, payment recording and balance retrieval.



I selected three measurable success criteria.



First, accurate payment recording, including protection against duplicate payments and overpayments.



Second, correct balance retrieval, where the server calculates the total fee, amount paid and outstanding balance.



Third, reliable and reviewable software changes, supported by automated tests, security checks and human review.



I rejected unnecessary features such as examination management, payroll and school timetabling because they would increase the workload without solving the immediate fee-management problem.



### Question 2: Why a single application on this technology stack? (1 minute 10 seconds)



**Show:** Architecture diagram and `docs/decision-record-2.md`.



I selected a layered monolithic architecture using TypeScript, Express and PostgreSQL.



The application separates the client interface, API routes, business logic and database.



I considered three approaches.



Local browser storage was rejected because records could become isolated on individual devices, making sharing and backup difficult.



Microservices were also rejected because they would introduce additional infrastructure, deployment and maintenance requirements for a small school and one primary developer.



The layered monolith provides centralised records, database transactions and clear separation of responsibilities without unnecessary operational complexity.



Its accepted trade-off is that server-based operations still require internet connectivity.



### Question 3: Why is the balance computed on the server? (1 minute 15 seconds)



**Show:** `src/routes/pupils.ts`, the fee-balance implementation, and `tests/feeBalance.test.ts`.



The balance is calculated on the server because financial information must have one authoritative source.



A client can be modified, interrupted or supplied with incorrect values. For that reason, the application does not accept a client-calculated outstanding balance as authoritative.



The server retrieves the pupil's fee schedule and recorded payments and calculates the outstanding balance.



The automated tests verify that the calculation is correct and that a balance does not become negative.



Our payment integration tests also verify overpayment rejection, duplicate-request protection, installment rules and concurrent payment handling.



In the final verification, all 140 automated tests passed, including all 17 database-backed integration tests.



### Question 4: Why these models and trust rules? (1 minute)



**Show:** `docs/decision-record-1.md` and `docs/ai-use-policy.md`.



OpenCode was selected as the AI-assisted development environment, OpenRouter as the model gateway and DeepSeek V3.2 as the selected coding model.



Ollama was considered as a local alternative but was not configured as part of the final workflow. Cost and available development resources influenced the selection.



I did not allow AI tools to receive real pupil names, guardian telephone numbers, identifiable payment references, database passwords, API keys or production database records.



AI-generated code was treated as a suggestion. I remained responsible for understanding changes, reviewing business rules, running tests and deciding whether a change was acceptable.



### Question 5: Show a pull request your gate blocked. Why is the control real? (1 minute 15 seconds)



**Show:** `docs/review-evidence/05-task3-quality-gate-blocked.png`, then the corresponding GitHub pull request and failed Actions run.



During the D9 demonstration, the server-side overpayment guard was temporarily disabled on a separate development branch.



The payment-rule tests detected that overpayments could be accepted. This demonstrated that the quality gate could identify a defect with financial consequences.



The overpayment guard was restored and regression testing was strengthened before the corrected implementation was merged.



I retain the blocked quality-gate screenshot and the successful quality-gate evidence.



The workflow provides actual automated test and build results, rather than relying only on a written claim that the code was reviewed.



I do not claim that GitHub branch protection technically prevents every merge until required status-check enforcement is independently verified.



### Question 6: What does NafaSchool not do, and what remains risky? (1 minute)



**Show:** Sections 9 and 11 of `docs/governance-artifact.md`.



NafaSchool does not currently provide live mobile-money gateway integration, automatic SMS receipts, parent self-service accounts or full multi-school management.



The mobile application has not completed secure end-to-end integration with the protected backend. Its current API address and authentication requirements still need correction.



Individual user accounts, role-based access, rate limiting and audit logging also require additional implementation.



The database integration tests passed against a dedicated disposable Neon testing branch. However, the initial application migrations have not yet been verified against a separate empty application database.



The dependency inventory contains 468 package entries, and both backend and mobile security audits reported zero vulnerabilities. Final licence approval still requires checking the course-approved licence list.



These limitations mean that academic verification should not be confused with unrestricted production readiness.



### Question 7: How would you add SMS receipts next term? (1 minute 15 seconds)



If Mariama requested SMS receipts next term, I would design a separate SMS notification component connected to the payment service.



A receipt would only be created after the backend successfully records and confirms a payment.



I would use a secure provider integration, an asynchronous message queue or outbox, delivery-status tracking and retry handling.



I would also require the appropriate guardian contact details and consent before sending messages.



The mobile application would never contain the provider's private credentials.



The maintenance cost would include provider charges per message, message-template maintenance, failed-delivery monitoring, integration updates, security reviews and support when guardian telephone numbers change.



I would first test the service with synthetic records and a limited pilot before introducing it across the school.



### Closing (35 seconds)



NafaSchool demonstrates how a small school fee-management system can be developed with clear business rules, server-side financial validation, automated testing and documented AI governance.



The work also shows the importance of identifying limitations honestly rather than claiming that unfinished functionality is complete.



I remain responsible for the software, its quality and any future release decisions.



Thank you.
