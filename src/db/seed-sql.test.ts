import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildSeedSql } from "./seed-sql";

describe("supabase/seed.sql", () => {
  it("is up to date with src/content (run `npm run db:seed:generate`)", () => {
    // Normalise line endings so a Windows checkout with CRLF still compares equal.
    const committed = readFileSync(path.join(process.cwd(), "supabase", "seed.sql"), "utf8").replace(/\r\n/g, "\n");
    expect(committed).toBe(buildSeedSql());
  });

  it("escapes quotes in content", () => {
    expect(buildSeedSql()).toContain("'Through the Robot''s Eyes'");
  });
});
