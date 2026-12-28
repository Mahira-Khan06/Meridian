import { mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
export async function storage() {
  const url = process.env.DATABASE_URL;
  if (process.env.NODE_ENV === "production" && !url)
    throw Error("Set DATABASE_URL for production");
  const db = url
    ? new (await import("pg")).Pool({ connectionString: url, max: 6 })
    : await local();
  async function local() {
    const { PGlite } = await import("@electric-sql/pglite");
    await mkdir("data", { recursive: true });
    return new PGlite(
      process.env.TEST_MEMORY === "yes" ? "memory://" : "data/atlas",
    );
  }
  async function query(sql: string, args: unknown[] = []): Promise<any[]> {
    return (
      await (
        db as {
          query: (sql: string, args: unknown[]) => Promise<{ rows: any[] }>;
        }
      ).query(sql, args)
    ).rows;
  }
  for (const ddl of [
    "CREATE TABLE IF NOT EXISTS members(id text PRIMARY KEY,email text UNIQUE NOT NULL,secret text,provider text UNIQUE)",
    "CREATE TABLE IF NOT EXISTS sessions(token text PRIMARY KEY,owner text REFERENCES members ON DELETE CASCADE,expires timestamptz NOT NULL)",
    "CREATE TABLE IF NOT EXISTS items(owner text REFERENCES members ON DELETE CASCADE,k text,v text NOT NULL,revision int NOT NULL,changed timestamptz DEFAULT now(),PRIMARY KEY(owner,k))",
    "CREATE TABLE IF NOT EXISTS history(owner text REFERENCES members ON DELETE CASCADE,k text,v text NOT NULL,revision int,changed timestamptz,PRIMARY KEY(owner,k,revision))",
  ])
    await query(ddl);
  await query("DELETE FROM sessions WHERE expires<now()");
  return {
    query,
    randomUUID,
    close: () => (url ? (db as any).end() : (db as any).close()),
  };
}
