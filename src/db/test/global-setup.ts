import { databaseUrl, dropDatabase, resetDatabase } from "@/db/migrate";

/** A throwaway database next to the dev one, rebuilt for every test run. */
export function testDatabaseUrl(): string {
  if (process.env.TEST_DATABASE_URL) return process.env.TEST_DATABASE_URL;
  const u = new URL(databaseUrl());
  u.pathname = "/roboforgelab_test";
  return u.toString();
}

export async function setup() {
  await resetDatabase(testDatabaseUrl(), { fixtures: true });
}

export async function teardown() {
  if (!process.env.KEEP_TEST_DB) await dropDatabase(testDatabaseUrl());
}
