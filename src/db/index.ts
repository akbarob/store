import { neon } from "@neondatabase/serverless";
import { parseEnv } from "@neon/env";
import { drizzle } from "drizzle-orm/neon-http";
import config from "../../neon";
import * as schema from "./schema";

// App traffic uses the pooled URL (DATABASE_URL). parseEnv validates it against
// neon.ts and throws a clear error if it's missing. Migrations use the direct URL
// (see drizzle.config.ts).
const { postgres } = parseEnv(config, ["DATABASE_URL"]);

export const db = drizzle(neon(postgres.databaseUrl), { schema });
