import { afterEach, describe, expect, it, vi } from "vitest";
import type { Pool } from "@neondatabase/serverless";
import { createApp } from "../src/app";
import type { Sql } from "../src/db";

const unusedPool = {
  connect: async () => {
    throw new Error("Pool should not be used by these route tests");
  },
} as unknown as Pool;

interface QueryCall {
  query: string;
  values: unknown[];
}

type QueryHandler = (query: string, values: unknown[]) => unknown[];

function mockSql(
  handler: QueryHandler,
  calls: QueryCall[] = []
): Sql {
  return ((
    strings: TemplateStringsArray,
    ...values: unknown[]
  ) => {
    const query = strings.join(" ").replace(/\s+/g, " ").trim();
    calls.push({ query, values });
    return Promise.resolve(handler(query, values));
  }) as unknown as Sql;
}


async function withServer(
  sql: Sql,
  run: (baseUrl: string) => Promise<void>,
  pool: Pool = unusedPool
): Promise<void> {
  const app = createApp({ pool, sql });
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

function successfulQueries(
  overrides: {
    pupilRows?: unknown[];
    feeScheduleRows?: unknown[];
    aggregateRows?: unknown[];
  } = {}
): QueryHandler {
  return (query) => {
    if (query.includes("FROM pupils")) {
      return overrides.pupilRows ?? [{ id: 1 }];
    }

    if (query.includes("FROM fee_schedules")) {
      return (
        overrides.feeScheduleRows ?? [
          {
            id: 2,
            term: "2026-2027 First Term",
            amount: 90_000,
            installments_allowed: 3,
          },
        ]
      );
    }

    if (query.includes("FROM payments")) {
      return (
        overrides.aggregateRows ?? [
          { total_paid: 30_000, installments_used: 1 },
        ]
      );
    }

    throw new Error(`Unexpected query: ${query}`);
  };
}

describe("GET /pupils/:id/balance", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the server-calculated balance for one fee schedule", async () => {
    const calls: QueryCall[] = [];

    await withServer(mockSql(successfulQueries(), calls), async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/pupils/1/balance?feeScheduleId=2`
      );

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        pupilId: 1,
        feeScheduleId: 2,
        term: "2026-2027 First Term",
        totalFee: 90_000,
        totalPaid: 30_000,
        installmentsUsed: 1,
        installmentsAllowed: 3,
        outstandingBalance: 60_000,
        installmentsRemaining: 2,
      });
    });

    expect(calls).toHaveLength(3);

    const paymentsCall = calls.find((call) =>
      call.query.includes("FROM payments")
    );
    expect(paymentsCall).toBeDefined();
    expect(paymentsCall?.query).toContain("fee_schedule_id =");
    expect(paymentsCall?.values).toEqual([1, 2]);
  });

  it("never returns a negative outstanding balance", async () => {
    const sql = mockSql(
      successfulQueries({
        aggregateRows: [{ total_paid: 100_000, installments_used: 3 }],
      })
    );

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/pupils/1/balance?feeScheduleId=2`
      );

      expect(response.status).toBe(200);
      const body = (await response.json()) as Record<string, unknown>;
      expect(body.outstandingBalance).toBe(0);
      expect(body.installmentsRemaining).toBe(0);
    });
  });

  it("returns 400 for an invalid pupil ID without touching the database", async () => {
    const calls: QueryCall[] = [];
    const sql = mockSql(successfulQueries(), calls);

    await withServer(sql, async (baseUrl) => {
      for (const pupilId of ["abc", "0", "-1", "1.5"]) {
        const response = await fetch(
          `${baseUrl}/pupils/${pupilId}/balance?feeScheduleId=2`
        );

        expect(response.status).toBe(400);
        const body = (await response.json()) as Record<string, unknown>;
        expect(body).toEqual({
          error: "id must be a positive integer",
          code: "VALIDATION_ERROR",
        });
      }
    });

    expect(calls).toHaveLength(0);
  });

  it("returns 400 for a missing or invalid feeScheduleId without touching the database", async () => {
    const calls: QueryCall[] = [];
    const sql = mockSql(successfulQueries(), calls);

    await withServer(sql, async (baseUrl) => {
      const urls = [
        `${baseUrl}/pupils/1/balance`,
        `${baseUrl}/pupils/1/balance?feeScheduleId=`,
        `${baseUrl}/pupils/1/balance?feeScheduleId=abc`,
        `${baseUrl}/pupils/1/balance?feeScheduleId=0`,
        `${baseUrl}/pupils/1/balance?feeScheduleId=1&feeScheduleId=2`,
      ];

      for (const url of urls) {
        const response = await fetch(url);

        expect(response.status).toBe(400);
        const body = (await response.json()) as Record<string, unknown>;
        expect(body).toEqual({
          error: "feeScheduleId must be a positive integer",
          code: "VALIDATION_ERROR",
        });
      }
    });

    expect(calls).toHaveLength(0);
  });

  it("returns 404 when the pupil does not exist", async () => {
    const calls: QueryCall[] = [];
    const sql = mockSql(
      successfulQueries({ pupilRows: [] }),
      calls
    );

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/pupils/99/balance?feeScheduleId=2`
      );

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        error: "Pupil not found",
        code: "PUPIL_NOT_FOUND",
      });
    });

    expect(calls).toHaveLength(1);
  });

  it("returns 404 when the requested fee schedule does not exist", async () => {
    const calls: QueryCall[] = [];
    const sql = mockSql(
      successfulQueries({ feeScheduleRows: [] }),
      calls
    );

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/pupils/1/balance?feeScheduleId=99`
      );

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        error: "Fee schedule not found",
        code: "FEE_SCHEDULE_NOT_FOUND",
      });
    });

    expect(calls).toHaveLength(2);
    expect(calls.some((call) => call.query.includes("FROM payments"))).toBe(
      false
    );
  });

  it("returns 503 with a generic message when the database is unavailable", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const sql = (() =>
      Promise.reject(
        Object.assign(
          new Error(
            "connect ECONNREFUSED postgres://user:password@localhost:5432/db"
          ),
          { code: "ECONNREFUSED" }
        )
      )) as unknown as Sql;

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/pupils/1/balance?feeScheduleId=2`
      );

      expect(response.status).toBe(503);
      const body = (await response.json()) as Record<string, unknown>;
      expect(body).toEqual({
        error: "Service unavailable. Please try again later.",
        code: "SERVICE_UNAVAILABLE",
      });

      const serialized = JSON.stringify(body);
      expect(serialized).not.toMatch(
        /ECONNREFUSED|postgres|DATABASE_URL|password/i
      );
      expect(errorSpy).toHaveBeenCalled();
    });
  });

  it("returns 503 when the database is busy", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const sql = (() =>
      Promise.reject(
        Object.assign(new Error("could not obtain lock"), { code: "55P03" })
      )) as unknown as Sql;

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/pupils/1/balance?feeScheduleId=2`
      );

      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({
        error: "Service unavailable. Please try again later.",
        code: "SERVICE_UNAVAILABLE",
      });
    });
  });

  it("returns 500 for an unexpected database error", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const sql = (() =>
      Promise.reject(new Error("syntax error at or near SELECT"))) as unknown as Sql;

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/pupils/1/balance?feeScheduleId=2`
      );

      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({
        error: "An unexpected error occurred.",
        code: "INTERNAL_ERROR",
      });
    });
  });
  it("keeps POST /pupils registration working", async () => {
    const sql = mockSql(() => []);

    const registrationPool = {
      query: async () => ({
        rows: [
          {
            pupil_id: 7,
            pupil_name: "Awa Diop",
            pupil_class: "CM1",
            guardian_id: 3,
            guardian_name: "Mariama Diop",
            guardian_phone: "+221700000000",
          },
        ],
      }),
    } as unknown as Pool;

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/pupils`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Awa Diop",
          class: "CM1",
          guardianName: "Mariama Diop",
          guardianPhone: "+221700000000",
        }),
      });
      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({
        pupil: {
          id: 7,
          name: "Awa Diop",
          class: "CM1",
        },
        guardian: {
          id: 3,
          name: "Mariama Diop",
          phone: "+221700000000",
        },
      });
    }, registrationPool);
  });
  it("returns 503 when pupil registration database is unavailable", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const sql = mockSql(() => []);

    const unavailablePool = {
      query: async () => {
        throw Object.assign(new Error("connection refused"), {
          code: "ECONNREFUSED",
        });
      },
    } as unknown as Pool;

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/pupils`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Awa Diop",
          class: "CM1",
          guardianName: "Mariama Diop",
          guardianPhone: "+221700000000",
        }),
      });
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({
        error: "Service unavailable. Please try again later.",
        code: "SERVICE_UNAVAILABLE",
      });
    }, unavailablePool);
  });

  it("returns 500 for an unexpected pupil registration error", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const sql = mockSql(() => []);

    const failingPool = {
      query: async () => {
        throw new Error("unexpected database error");
      },
    } as unknown as Pool;

    await withServer(sql, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/pupils`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Awa Diop",
          class: "CM1",
          guardianName: "Mariama Diop",
          guardianPhone: "+221700000000",
        }),
      });
      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({
        error: "An unexpected error occurred.",
        code: "INTERNAL_ERROR",
      });
    }, failingPool);
  });
});