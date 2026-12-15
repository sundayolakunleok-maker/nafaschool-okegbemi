import express, { type ErrorRequestHandler } from "express";
import { timingSafeEqual } from "node:crypto";
import type { Pool } from "@neondatabase/serverless";
import type { Sql } from "./db.js";
import { createPaymentsRouter } from "./routes/payments.js";
import type { MobileMoneyVerifier } from "./services/mobileMoneyProvider.js";
import { createPupilsRouter } from "./routes/pupils.js";

export interface AppDependencies {
  pool: Pool;
  sql: Sql;
  apiKey?: string;
  mobileMoneyVerifier?: MobileMoneyVerifier;
}

export function createApp({ pool, sql, apiKey, mobileMoneyVerifier }: AppDependencies) {
  const app = express();

  app.use(express.json({ limit: "16kb" }));

  app.get("/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "NafaSchool API",
    });
  });

  // Protect the API routes when a deployment API key is configured.
  if (apiKey) {
    const expectedKey = Buffer.from(apiKey);

    app.use((req, res, next) => {
      const suppliedKey = req.get("x-api-key");

      if (!suppliedKey) {
        res.status(401).json({
          error: "Unauthorized",
          code: "UNAUTHORIZED",
        });
        return;
      }

      const supplied = Buffer.from(suppliedKey);

      if (
        supplied.length !== expectedKey.length ||
        !timingSafeEqual(supplied, expectedKey)
      ) {
        res.status(401).json({
          error: "Unauthorized",
          code: "UNAUTHORIZED",
        });
        return;
      }

      next();
    });
  }

  app.use(createPupilsRouter(sql, pool));
  app.use(createPaymentsRouter(pool, mobileMoneyVerifier));

  const errorHandler: ErrorRequestHandler = (
    error,
    _req,
    res,
    _next
  ) => {
    if (error instanceof SyntaxError && "body" in error) {
      res.status(400).json({
        error: "Invalid JSON body",
        code: "INVALID_JSON",
      });
      return;
    }

    console.error(
      "Unhandled error:",
      error instanceof Error ? error.message : "unknown error"
    );

    res.status(500).json({
      error: "An unexpected error occurred.",
      code: "INTERNAL_ERROR",
    });
  };

  app.use(errorHandler);

  return app;
}
