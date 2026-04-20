// Load .env.local so Supabase credentials are available during tests.
// Uses dotenv directly because Next.js env loading only runs inside Next.
import { config } from "dotenv";
config({ path: ".env.local" });
