import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { Client, type ClientConfig } from "pg";

export const DEFAULT_DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:54322/roboforgelab";

const root = process.cwd();
const migrationsDir = path.join(root, "supabase", "migrations");
const shimFile = path.join(root, "supabase", "local", "supabase-shim.sql");
const fixturesFile = path.join(root, "supabase", "local", "dev-fixtures.sql");
const seedFile = path.join(root, "supabase", "seed.sql");

let envLoaded = false;

/** Reads DATABASE_URL from .env.local (if present) the first time it is needed. */
export function databaseUrl(): string {
  if (!envLoaded) {
    envLoaded = true;
    const envFile = path.join(root, ".env.local");
    if (!process.env.DATABASE_URL && existsSync(envFile)) process.loadEnvFile(envFile);
  }
  return process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL;
}

export function migrationFiles(): string[] {
  return readdirSync(migrationsDir)
    .filter((f) => /^\d{14}_[a-z0-9_]+\.sql$/.test(f))
    .sort();
}

export async function connect(url = databaseUrl(), extra: Partial<ClientConfig> = {}): Promise<Client> {
  const client = new Client({ connectionString: url, ...extra });
  await client.connect();
  return client;
}

/** Applies the Supabase shim only on plain PostgreSQL (no `auth` schema yet). */
async function ensureSupabaseShape(client: Client): Promise<boolean> {
  const { rows } = await client.query("select 1 from pg_namespace where nspname = 'auth'");
  if (rows.length > 0) return false;
  await client.query(readFileSync(shimFile, "utf8"));
  return true;
}

export async function migrate(client: Client, log: (s: string) => void = () => {}): Promise<string[]> {
  if (await ensureSupabaseShape(client)) log("applied local Supabase shim");
  await client.query(`
    create schema if not exists _local;
    create table if not exists _local.schema_migrations (
      version text primary key,
      name text not null,
      applied_at timestamptz not null default now()
    );
  `);
  const { rows } = await client.query<{ version: string }>("select version from _local.schema_migrations");
  const applied = new Set(rows.map((r) => r.version));
  const newlyApplied: string[] = [];

  for (const file of migrationFiles()) {
    const version = file.slice(0, 14);
    if (applied.has(version)) continue;
    const sql = readFileSync(path.join(migrationsDir, file), "utf8");
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query("insert into _local.schema_migrations (version, name) values ($1, $2)", [version, file]);
      await client.query("commit");
    } catch (err) {
      await client.query("rollback");
      throw new Error(`Migration ${file} failed: ${(err as Error).message}`);
    }
    newlyApplied.push(file);
    log(`applied ${file}`);
  }
  return newlyApplied;
}

export async function seed(client: Client): Promise<void> {
  await client.query(readFileSync(seedFile, "utf8"));
}

export async function applyFixtures(client: Client): Promise<void> {
  await client.query(readFileSync(fixturesFile, "utf8"));
}

function assertLocal(url: URL) {
  if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname)) {
    throw new Error(`Refusing to reset non-local database host "${url.hostname}".`);
  }
  const db = url.pathname.slice(1);
  if (!db || db === "postgres") {
    throw new Error(
      `Refusing to drop database "${db || "(none)"}". Use a dedicated database name, or run \`npx supabase db reset\` for a Supabase stack.`,
    );
  }
}

/** Drops and recreates a LOCAL database, then migrates and seeds it. */
export async function resetDatabase(
  url = databaseUrl(),
  opts: { fixtures?: boolean; log?: (s: string) => void } = {},
): Promise<void> {
  const log = opts.log ?? (() => {});
  const target = new URL(url);
  assertLocal(target);
  const dbName = decodeURIComponent(target.pathname.slice(1));

  const admin = new URL(url);
  admin.pathname = "/postgres";
  const adminClient = await connect(admin.toString());
  try {
    await adminClient.query(`drop database if exists "${dbName.replace(/"/g, '""')}" with (force)`);
    await adminClient.query(`create database "${dbName.replace(/"/g, '""')}"`);
    log(`recreated database ${dbName}`);
  } finally {
    await adminClient.end();
  }

  const client = await connect(url);
  try {
    await migrate(client, log);
    await seed(client);
    log("seeded canonical content");
    if (opts.fixtures ?? true) {
      await applyFixtures(client);
      log("applied local development fixtures");
    }
  } finally {
    await client.end();
  }
}

export async function dropDatabase(url: string): Promise<void> {
  const target = new URL(url);
  assertLocal(target);
  const admin = new URL(url);
  admin.pathname = "/postgres";
  const c = await connect(admin.toString());
  try {
    await c.query(`drop database if exists "${target.pathname.slice(1).replace(/"/g, '""')}" with (force)`);
  } finally {
    await c.end();
  }
}
