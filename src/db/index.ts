import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

type GlobalDbState = {
  sqlite?: Database.Database;
  db?: BetterSQLite3Database<typeof schema>;
  dbPath?: string;
};

const globalForDb = globalThis as unknown as GlobalDbState;

export function resolveDatabasePath(): string {
  return process.env.DATABASE_URL || "./data/portfolio.db";
}

export function getSqlite(): Database.Database {
  const targetPath = resolveDatabasePath();
  if (globalForDb.sqlite && globalForDb.dbPath === targetPath) {
    return globalForDb.sqlite;
  }

  if (targetPath !== ":memory:") {
    const dir = path.dirname(path.resolve(targetPath));
    fs.mkdirSync(dir, { recursive: true });
  }

  const sqlite = new Database(targetPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("synchronous = NORMAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");

  globalForDb.sqlite = sqlite;
  globalForDb.dbPath = targetPath;
  globalForDb.db = drizzle(sqlite, { schema });
  return sqlite;
}

export function getDb(): BetterSQLite3Database<typeof schema> {
  const targetPath = resolveDatabasePath();
  if (!globalForDb.db || globalForDb.dbPath !== targetPath) {
    getSqlite();
  }
  return globalForDb.db!;
}

export function closeDbForTesting(): void {
  if (globalForDb.sqlite) {
    globalForDb.sqlite.close();
    globalForDb.sqlite = undefined;
    globalForDb.db = undefined;
    globalForDb.dbPath = undefined;
  }
}

export { schema };
