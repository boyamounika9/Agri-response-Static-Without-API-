import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

// Database is optional — app works in in-memory mode without DATABASE_URL
export let pool: InstanceType<typeof Pool> | null = null;
export let db: ReturnType<typeof drizzle> | null = null;

if (process.env.DATABASE_URL) {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle(pool, { schema });
} else {
  console.warn(
    "[db] DATABASE_URL not set — running without database (in-memory mode).\n" +
    "     Query history won't persist across restarts, but Ask Query still works via Gemini/mock."
  );
}
