import { afterEach, describe, expect, it, vi } from "vitest";
import type { Pool } from "@neondatabase/serverless";
import { createApp } from "../src/app";
import type { Sql } from "../src/db";

const API_KEY = "nafaschool-test-api-key-1234567890";

const unusedSql = (() => {
  throw new Error("SQL client should not be used in this test");
}) as unknown as Sql;

function failingPool(): Pool {
  return {
    connect: async () => {
      throw Object.assign(new Error("connection refused"), {
        code: "ECONNREFUSED",
      });
    },
  } as unknown as Pool;
}

async function withServer(
  run: (baseUrl: string) => Promise<void>
): Promise<void> {
  const app = createApp({
    pool: failingPool(),
    sql: unusedSql,
    apiKey: API_KEY,
  });

  const server = app.listen(0);

  await new Promise<void>((resolve) => server.once("listening", resolve));

  const address = server.address();
  const port =
    typeof address === "object" && address !== null ? address.port : 0;

  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    const closed = new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });

    server.closeAllConnections();
    await closed;
  }
}

describe("API key security", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("allows GET /health without an API key", async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/health`);

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        status: "ok",
        service: "NafaSchool API",
      });
    });
  });

  it("rejects requests without an API key", async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pupilId: 1,
          feeScheduleId: 1,
          amount: 30000,
          method: "cash",
          requestId: "req-12345678",
        }),
      });

      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({
        error: "Unauthorized",
        code: "UNAUTHORIZED",
      });
    });
  });

  it("rejects requests with an incorrect API key", async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "incorrect-api-key",
        },
        body: JSON.stringify({
          pupilId: 1,
          feeScheduleId: 1,
          amount: 30000,
          method: "cash",
          requestId: "req-12345678",
        }),
      });

      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({
        error: "Unauthorized",
        code: "UNAUTHORIZED",
      });
    });
  });

  it("allows a request with the correct API key through authentication", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
        },
        body: JSON.stringify({
          pupilId: 1,
          feeScheduleId: 1,
          amount: 30000,
          method: "cash",
          requestId: "req-12345678",
        }),
      });

      // Authentication succeeds, then the simulated database fails.
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({
        error: "Service unavailable. Please try again later.",
        code: "SERVICE_UNAVAILABLE",
      });
    });
  });
});
