import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import { getDb } from "./index";

export function runMigrations(): void {
  const db = getDb();
  const migrationsFolder = path.resolve(process.cwd(), "drizzle");
  migrate(db, { migrationsFolder });
}

if (require.main === module) {
  runMigrations();
  console.log("Database migrations applied successfully.");
}
