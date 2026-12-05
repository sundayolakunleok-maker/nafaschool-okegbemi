import { createApp } from "./app.js";
import { pool, sql } from "./db.js";

const apiKey = process.env.API_KEY;

if (!apiKey || apiKey.length < 32) {
  throw new Error(
    "API_KEY must be configured with at least 32 characters."
  );
}

const app = createApp({ pool, sql, apiKey });
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`NafaSchool API server listening on port ${port}`);
});
