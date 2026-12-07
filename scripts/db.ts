/**
 * Local database commands. Usage:
 *
 *   npm run db:reset            drop, migrate, seed and add dev fixtures (local only)
 *   npm run db:migrate          apply pending migrations
 *   npm run db:seed:generate    regenerate supabase/seed.sql from src/content
 *   npm run db:status           list applied migrations and row counts
 *
 * DATABASE_URL defaults to postgresql://postgres:postgres@127.0.0.1:54322/roboforgelab
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { buildSeedSql } from "@/db/seed-sql";
import { connect, databaseUrl, migrate, migrationFiles, resetDatabase } from "@/db/migrate";

const log = (s: string) => console.log(`  ${s}`);

function redact(url: string) {
  const u = new URL(url);
  if (u.password) u.password = "****";
  return u.toString();
}

async function main() {
  const [command, ...flags] = process.argv.slice(2);
  const url = databaseUrl();

  switch (command) {
    case "generate-seed": {
      const file = path.join(process.cwd(), "supabase", "seed.sql");
      writeFileSync(file, buildSeedSql());
      console.log(`Wrote ${path.relative(process.cwd(), file)}`);
      return;
    }
    case "reset": {
      console.log(`Resetting ${redact(url)}`);
      await resetDatabase(url, { fixtures: !flags.includes("--no-fixtures"), log });
      console.log("Done.");
      return;
    }
    case "migrate": {
      console.log(`Migrating ${redact(url)}`);
      const c = await connect(url);
      try {
        const applied = await migrate(c, log);
        console.log(applied.length ? "Done." : "Already up to date.");
      } finally {
        await c.end();
      }
      return;
    }
    case "status": {
      const c = await connect(url);
      try {
        const { rows } = await c.query<{ name: string; applied_at: Date }>(
          "select name, applied_at from _local.schema_migrations order by version",
        );
        const applied = new Set(rows.map((r) => r.name));
        console.log(`Database: ${redact(url)}\n\nMigrations:`);
        for (const f of migrationFiles()) console.log(`  ${applied.has(f) ? "✓" : "·"} ${f}`);
        const counts = await c.query(`
          select 'modules' as t, count(*) from public.curriculum_modules union all
          select 'episodes', count(*) from public.episodes union all
          select 'levels', count(*) from public.progression_levels union all
          select 'builds', count(*) from public.engineering_builds union all
          select 'learners', count(*) from public.learners union all
          select 'xp transactions', count(*) from public.xp_transactions union all
          select 'taster sessions', count(*) from public.taster_sessions`);
        console.log("\nRows:");
        for (const r of counts.rows) console.log(`  ${String(r.t).padEnd(16)} ${r.count}`);
      } finally {
        await c.end();
      }
      return;
    }
    default:
      console.error("Usage: tsx scripts/db.ts <reset [--no-fixtures] | migrate | status | generate-seed>");
      process.exitCode = 1;
  }
}

main().catch((err: Error) => {
  console.error(`\nError: ${err.message}`);
  process.exitCode = 1;
});
