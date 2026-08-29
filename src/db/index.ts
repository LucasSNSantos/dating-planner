import "server-only";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  throw new Error(
    "TURSO_DATABASE_URL is not set. Add it to your .env file (see .env.example)."
  );
}

export const db = drizzle({
  connection: {
    url,
    // authToken is optional for local file:/ databases
    authToken,
  },
  schema,
});

export { schema };
