import type { Client } from "pg";
import { connect } from "@/db/migrate";
import { testDatabaseUrl } from "./global-setup";

/** Fixture ids from supabase/local/dev-fixtures.sql. */
export const ids = {
  instructor: "00000000-0000-4000-8000-000000000001",
  guardian: "00000000-0000-4000-8000-000000000002",
  junior: "00000000-0000-4000-8000-000000000003",
  senior: "00000000-0000-4000-8000-000000000004",
  admin: "00000000-0000-4000-8000-000000000005",
} as const;

export async function testClient(): Promise<Client> {
  return connect(testDatabaseUrl());
}

/**
 * Runs `fn` as a Supabase role inside the current transaction, the same way
 * PostgREST does: SET LOCAL ROLE plus JWT claims. Restores the session role
 * afterwards so the next statement runs as the owner again.
 */
export async function as<T>(
  c: Client,
  who: { role: "anon" | "authenticated" | "service_role"; sub?: string },
  fn: () => Promise<T>,
): Promise<T> {
  await c.query("savepoint as_role");
  try {
    await c.query(`set local role ${who.role}`);
    await c.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify(who.sub ? { sub: who.sub, role: who.role } : { role: who.role }),
    ]);
    const result = await fn();
    await c.query("release savepoint as_role");
    await c.query("reset role");
    await c.query("select set_config('request.jwt.claims', '', true)");
    return result;
  } catch (err) {
    await c.query("rollback to savepoint as_role");
    await c.query("reset role");
    throw err;
  }
}

export const asUser = <T>(c: Client, sub: string, fn: () => Promise<T>) => as(c, { role: "authenticated", sub }, fn);
export const asAnon = <T>(c: Client, fn: () => Promise<T>) => as(c, { role: "anon" }, fn);
export const asServer = <T>(c: Client, fn: () => Promise<T>) => as(c, { role: "service_role" }, fn);

/** Runs a statement expected to fail, without aborting the surrounding transaction. */
export async function errorOf(c: Client, sql: string, params: unknown[] = []): Promise<string> {
  await c.query("savepoint expect_error");
  try {
    await c.query(sql, params);
  } catch (err) {
    await c.query("rollback to savepoint expect_error");
    return (err as Error).message;
  }
  await c.query("release savepoint expect_error");
  throw new Error(`Expected an error from: ${sql}`);
}

export async function scalar<T = unknown>(c: Client, sql: string, params: unknown[] = []): Promise<T> {
  const { rows } = await c.query(sql, params);
  return Object.values(rows[0] ?? {})[0] as T;
}
