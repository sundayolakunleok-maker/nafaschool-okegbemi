# NafaSchool Database Data Model

## 1. Project Overview

NafaSchool is a school fee management system for Complexe Scolaire Les Palmiers in Pikine, Senegal. It manages pupil information, guardian details, school fee schedules and payment records.

The database uses PostgreSQL to store financial records centrally.

## 2. Database Entities

### A. Guardian

Stores parent or guardian details.

| Field | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| name | TEXT | Guardian's full name |
| phone | TEXT | Guardian's phone number |

### B. Pupil

Stores pupil information and links each pupil to a guardian.

| Field | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| name | TEXT | Pupil's full name |
| class | TEXT | Pupil's class |
| guardian_id | INTEGER | Foreign key referencing Guardian |

### C. FeeSchedule

Stores the approved school fee and installment limit for each term.

| Field | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| term | TEXT | Academic term |
| amount | INTEGER | Fee amount in XOF |
| installments_allowed | INTEGER | Maximum number of installments |

Project fee amount: 90,000 XOF.

Maximum installments: 3.

### D. Payment

Stores individual payments made towards a pupil's fee schedule.

| Field | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| pupil_id | INTEGER | Foreign key referencing Pupil |
| fee_schedule_id | INTEGER | Foreign key referencing FeeSchedule |
| amount | INTEGER | Amount paid in XOF |
| method | TEXT | Payment method |
| request_id | TEXT | Unique client request identifier |
| recorded_at | TIMESTAMPTZ | Date and time payment was recorded |

## 3. Relationships

- One guardian can be associated with many pupils.
- Each pupil belongs to one guardian.
- One pupil can have many payment records.
- Each payment belongs to one pupil.
- One fee schedule can be associated with many payment records.
- Each payment references one fee schedule.
- The pupil and fee schedule together identify the fee obligation against which a payment is recorded.

## 4. Data Integrity Rules

1. Every pupil must have a valid guardian.
2. Every payment must reference an existing pupil.
3. Every payment must reference an existing fee schedule.
4. Payment amounts must be positive.
5. Each payment request ID must be unique to prevent duplicate payment records.
6. Fee amounts and installment limits are stored in the FeeSchedule table.
7. Outstanding balances and installments used are calculated by the server, not stored as permanent pupil fields.
8. Database constraints protect relationships and required fields.

## 5. Server-Side Calculations

The backend calculates:

- Total fees due.
- Total payments received for a pupil and fee schedule.
- Number of installments used.
- Outstanding balance.

Calculations use central PostgreSQL records rather than figures supplied by the browser.

## 6. Database Technology

- Database: PostgreSQL
- Hosting: Neon PostgreSQL
- Application: NafaSchool
- Currency: West African CFA franc (XOF)

This data model supports payment tracking against individual fee schedules, balance calculations and future reporting.
