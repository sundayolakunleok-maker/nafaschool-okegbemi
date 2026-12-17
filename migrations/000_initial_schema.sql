-- NafaSchool initial database schema
-- Purpose: Create the original database tables for a fresh installation.
-- Apply this migration once to a new, empty application database.
-- Apply 001_payments_fee_schedule_id.sql immediately afterwards.
-- Never apply this file to an existing production database.

BEGIN;

CREATE TABLE guardians (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL
);

CREATE TABLE pupils (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    class TEXT NOT NULL,
    guardian_id INTEGER NOT NULL REFERENCES guardians(id)
);

CREATE TABLE fee_schedules (
    id SERIAL PRIMARY KEY,
    term TEXT NOT NULL UNIQUE,
    amount INTEGER NOT NULL CHECK (amount > 0),
    installments_allowed INTEGER NOT NULL CHECK (installments_allowed > 0)
);

CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    pupil_id INTEGER NOT NULL REFERENCES pupils(id),
    amount INTEGER NOT NULL CHECK (amount > 0),
    method TEXT NOT NULL,
    request_id TEXT NOT NULL UNIQUE,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMIT;