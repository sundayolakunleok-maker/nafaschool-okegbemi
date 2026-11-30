import { Router, type Request, type Response } from "express";
import type { Sql } from "../db.js";
import {
  HttpError,
  isDatabaseBusyError,
  isDatabaseConnectionError,
} from "../lib/httpError.js";

const MAX_INT4 = 2_147_483_647;

interface PupilRow {
  id: number;
}

interface FeeScheduleRow {
  id: number;
  term: string;
  amount: number;
  installments_allowed: number;
}

interface PaymentAggregateRow {
  total_paid: number;
  installments_used: number;
}

function parsePositiveInt(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const parsed = Number(value);

  if (
    !Number.isSafeInteger(parsed) ||
    parsed <= 0 ||
    parsed > MAX_INT4
  ) {
    return null;
  }

  return parsed;
}

export function createPupilsRouter(sql: Sql): Router {
  const router = Router();

  // Pupil registration endpoint
  router.post("/pupils", async (req: Request, res: Response) => {
    try {
      // Check if request body exists
      if (!req.body) {
        return res.status(400).json({
          error: "Request body is required",
        });
      }

      const { name, class: className, guardianName, guardianPhone } = req.body;

      // Validate all fields are present and are strings
      if (!name || !className || !guardianName || !guardianPhone) {
        return res.status(400).json({
          error:
            "All fields are required: name, class, guardianName, guardianPhone",
        });
      }

      // Validate that all fields are strings
      if (
        typeof name !== "string" ||
        typeof className !== "string" ||
        typeof guardianName !== "string" ||
        typeof guardianPhone !== "string"
      ) {
        return res.status(400).json({
          error: "All fields must be strings",
        });
      }

      // Trim and validate non-empty strings
      const trimmedName = name.trim();
      const trimmedClassName = className.trim();
      const trimmedGuardianName = guardianName.trim();
      const trimmedGuardianPhone = guardianPhone.trim();

      if (
        !trimmedName ||
        !trimmedClassName ||
        !trimmedGuardianName ||
        !trimmedGuardianPhone
      ) {
        return res.status(400).json({
          error: "All fields must contain non-whitespace characters",
        });
      }

      // Atomic insertion using CTEs
      const result = await sql`
        WITH inserted_guardian AS (
          INSERT INTO guardians (name, phone)
          VALUES (${trimmedGuardianName}, ${trimmedGuardianPhone})
          RETURNING id, name, phone
        ),
        inserted_pupil AS (
          INSERT INTO pupils (name, class, guardian_id)
          SELECT ${trimmedName}, ${trimmedClassName}, id
          FROM inserted_guardian
          RETURNING id, name, class, guardian_id
        )
        SELECT
          pupil.id as pupil_id,
          pupil.name as pupil_name,
          pupil.class as pupil_class,
          guardian.id as guardian_id,
          guardian.name as guardian_name,
          guardian.phone as guardian_phone
        FROM inserted_pupil pupil
        JOIN inserted_guardian guardian ON pupil.guardian_id = guardian.id
      `;

      if (result.length === 0) {
        throw new Error("Insertion failed");
      }

      const createdRecord = result[0];

      return res.status(201).json({
        pupil: {
          id: createdRecord.pupil_id,
          name: createdRecord.pupil_name,
          class: createdRecord.pupil_class,
        },
        guardian: {
          id: createdRecord.guardian_id,
          name: createdRecord.guardian_name,
          phone: createdRecord.guardian_phone,
        },
      });
    } catch (error) {
      // Handle database errors without exposing internal details
      console.error("Database error:", error);
      return res.status(503).json({
        error: "Service unavailable. Please try again later.",
      });
    }
  });

  // Pupil fee balance for a specific fee schedule (term).
  // The current term is never guessed: feeScheduleId identifies the term.
  router.get("/pupils/:id/balance", async (req: Request, res: Response) => {
    try {
      const pupilId = parsePositiveInt(req.params.id);
      if (pupilId === null) {
        return res.status(400).json({
          error: "id must be a positive integer",
          code: "VALIDATION_ERROR",
        });
      }

      const feeScheduleId = parsePositiveInt(req.query.feeScheduleId);
      if (feeScheduleId === null) {
        return res.status(400).json({
          error: "feeScheduleId must be a positive integer",
          code: "VALIDATION_ERROR",
        });
      }

      const pupils = (await sql`
        SELECT id
        FROM pupils
        WHERE id = ${pupilId}
      `) as PupilRow[];

      if (pupils.length === 0) {
        throw new HttpError(404, "PUPIL_NOT_FOUND", "Pupil not found");
      }

      const feeSchedules = (await sql`
        SELECT id, term, amount, installments_allowed
        FROM fee_schedules
        WHERE id = ${feeScheduleId}
      `) as FeeScheduleRow[];

      const feeSchedule = feeSchedules[0];
      if (!feeSchedule) {
        throw new HttpError(
          404,
          "FEE_SCHEDULE_NOT_FOUND",
          "Fee schedule not found"
        );
      }

      // Aggregate only this pupil's payments for this fee schedule, so
      // balances from different terms are never combined.
      const aggregates = (await sql`
        SELECT
          COALESCE(SUM(amount), 0)::int AS total_paid,
          COUNT(*)::int AS installments_used
        FROM payments
        WHERE pupil_id = ${pupilId}
          AND fee_schedule_id = ${feeScheduleId}
      `) as PaymentAggregateRow[];

      const aggregate = aggregates[0] ?? {
        total_paid: 0,
        installments_used: 0,
      };

      const totalFee = feeSchedule.amount;
      const totalPaid = aggregate.total_paid;

      return res.status(200).json({
        pupilId,
        feeScheduleId,
        term: feeSchedule.term,
        totalFee,
        totalPaid,
        installmentsUsed: aggregate.installments_used,
        installmentsAllowed: feeSchedule.installments_allowed,
        outstandingBalance: Math.max(0, totalFee - totalPaid),
        installmentsRemaining: Math.max(
          0,
          feeSchedule.installments_allowed - aggregate.installments_used
        ),
      });
    } catch (error) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({
          error: error.message,
          code: error.code,
          ...(error.details ? { details: error.details } : {}),
        });
      }

      if (isDatabaseConnectionError(error) || isDatabaseBusyError(error)) {
        console.error(
          "Balance database unavailable:",
          error instanceof Error ? error.message : "unknown error"
        );
        return res.status(503).json({
          error: "Service unavailable. Please try again later.",
          code: "SERVICE_UNAVAILABLE",
        });
      }

      console.error(
        "Unexpected balance error:",
        error instanceof Error ? error.message : "unknown error"
      );
      return res.status(500).json({
        error: "An unexpected error occurred.",
        code: "INTERNAL_ERROR",
      });
    }
  });

  return router;
}
