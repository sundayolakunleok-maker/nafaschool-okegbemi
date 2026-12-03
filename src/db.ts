import "dotenv/config";
import { neon, Pool, neonConfig, type NeonQueryFunction } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

export type Sql = NeonQueryFunction<false, false>;
export const sql = neon(connectionString);
export const pool = new Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 30000,
});

pool.on("error", (error: Error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});
