# NafaSchool AI-Use Policy

**Project:** NafaSchool School Fee Management System
**Course:** MIT 624 AI-Powered Software Development
**Policy owner and accountable developer:** Sunday Okegbemi
**Effective date:** 16 December 2026

## 1. Purpose

This policy defines how AI development tools may be used during the design, implementation, testing, documentation and maintenance of NafaSchool. AI assistance supports development but does not replace human judgement, code review or responsibility for software quality.

## 2. Approved tools and models

The project uses OpenCode as the AI-assisted development environment, OpenRouter as the model access gateway, and DeepSeek V3.2 as the selected development model.

These tools may assist with:
- Drafting and explaining application code.
- Suggesting tests and identifying possible defects.
- Reviewing code for correctness, security and maintainability.
- Preparing technical documentation and implementation plans.

Ollama was considered as a local alternative but was not configured as part of the project workflow. The use of any additional model or tool requires review by the accountable developer before adoption.

## 3. Information that must never be sent to hosted AI services

NafaSchool handles school and payment-related information. The following must never be submitted to OpenRouter or another hosted AI model:

- Pupil names, guardian names, telephone numbers and personal records.
- Payment references, transaction identifiers and identifiable payment records.
- Real school fee or account records that can identify a pupil or family.
- API keys, passwords, access tokens, database URLs and private credentials.
- Production database exports, private environment files or confidential school documents.

Development examples must use synthetic or properly anonymised data. Secrets must remain in protected local environment files or approved secret-management systems. They must not be committed to Git.

## 4. Human review and accountability

Sunday Okegbemi is the accountable developer and must review every proposed change before it is accepted.

AI-generated code must not be trusted solely because it appears correct or passes a superficial review. The developer must:
- Read and understand the proposed changes.
- Check business rules, input validation and server-side authority.
- Review security, error handling and data integrity.
- Run relevant automated tests and the production build.
- Check dependency vulnerabilities and licensing evidence.
- Confirm that no credentials or confidential records have been exposed.

No AI agent may independently approve, merge or deploy changes. The accountable developer retains responsibility for every merge and release decision.

## 5. AI disclosure in pull requests

Every pull request that contains AI-assisted work must include an AI contribution disclosure. The disclosure must identify the tool or model used, describe the type of assistance provided, and state that a human reviewed and verified the accepted changes.

A suggested disclosure is:

"AI assistance: OpenCode with OpenRouter and DeepSeek V3.2 was used to support drafting, code suggestions or test development. The author reviewed the changes, ran the relevant checks and accepts responsibility for the final implementation."

The disclosure must be adjusted to describe the actual assistance used. It must not claim that AI wrote or tested work that it did not perform.

## 6. Verification and enforcement

Before a pull request is merged, the accountable developer must check:
- Required tests and relevant route or integration tests.
- TypeScript checks and production build.
- Dependency security audit.
- Review of changed files and Git diff.
- Absence of secrets and confidential information.
- Compliance with this policy and the project's documented decisions.

The GitHub Actions quality gate provides automated evidence, but a passing workflow does not replace human review. A failed required check must be investigated and corrected before the change is accepted.

Where repository branch protection or mandatory status-check enforcement has not been verified, this policy must not claim that GitHub technically prevents every unapproved merge. The developer remains responsible for following the review process.

## 7. Accountability

The accountable developer is Sunday Okegbemi. Responsibility for correctness, privacy, security, testing, approval and release remains with the human developer, regardless of the amount of AI assistance used.

**Policy review:** Review this policy whenever the approved tools, data-handling arrangements, project architecture or development workflow changes.
