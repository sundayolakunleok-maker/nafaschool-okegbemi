import "dotenv/config";
import express from "express";
import { neon, Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { createApp } from "./app.js";
import { createMockMobileMoneyVerifier } from "./services/mockMobileMoneyVerifier.js";

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL is required.");
}

neonConfig.webSocketConstructor = ws;

const sql = neon(connectionString);
const pool = new Pool({
  connectionString,
  max: 3,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
});

const app = express();
const mockReference = process.env.TASK3_MOCK_MOBILE_MONEY_REFERENCE;
const mockAmount = Number(process.env.TASK3_MOCK_MOBILE_MONEY_AMOUNT);

const mobileMoneyVerifier = createMockMobileMoneyVerifier(
  mockReference,
  mockAmount
);


const allowedOrigins = new Set([
  "http://localhost:8081",
  "http://127.0.0.1:8081",
]);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(createApp({ pool, sql, mobileMoneyVerifier }));

const port = 3001;

app.listen(port, "127.0.0.1", () => {
  console.log(`NafaSchool Task 3 TEST API running at http://127.0.0.1:${port}`);
  console.log("Database: TEST_DATABASE_URL");
  console.log("Allowed browser origins: localhost:8081 and 127.0.0.1:8081");
  console.log("Bound to loopback only. Render deployment is unchanged.");
});

process.on("SIGINT", async () => {
  await pool.end();
  process.exit(0);
});
