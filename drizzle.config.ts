import { parseEnv } from "@neon/env";
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";
import neonConfig from "./neon";

// drizzle-kit doesn't read Next's env files, so load them here.
config({ path: ".env.local" });
config();

// Migrations must use Neon's direct (non-pooled) connection; the pooled
// PgBouncer endpoint doesn't support the session state migrations rely on.
const { postgres } = parseEnv(neonConfig, ["DATABASE_URL_UNPOOLED"]);

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: postgres.databaseUrlUnpooled },
});
