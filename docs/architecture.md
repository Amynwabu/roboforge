# Architecture

RoboForgeLab is planned as a **modular monolith** (skill §31): one Next.js application with clear internal boundaries, backed later by PostgreSQL/Supabase.

## Current layout

```
src/
  app/            Routes (public website). Server Components by default.
  components/     UI. Client components only where interaction needs them
                  (site header, Evidence Board, level tabs, course explorer).
  content/        Canonical, versioned content data (curriculum, Season 1,
                  levels, builds, houses, XP rules).
  domain/         Zod schemas and pure business rules (progression, episode
                  unlocks, XP ledger, reachability) with unit tests.
  db/             Seed generator, migration runner and database integration tests.
  lib/            Small view helpers.
  proxy.ts        Returns HTTP 404 for unknown content slugs.
docs/             Assessment, architecture and analysis documents.
scripts/db.ts     Local database commands (reset, migrate, status, generate-seed).
supabase/         Migrations, generated seed, local shim and dev fixtures.
```

## Content as versioned data

Story content and unlock rules are stored as data, not hard-coded into pages (skill §14). Every record carries a `version` and a `status` (`draft` → `in_review` → `approved` → `published` → `archived`). The Zod schemas in `src/domain/schemas.ts` define the shape that future database tables will take. Moving content into PostgreSQL then only changes where it is loaded from.

## Business rules

`src/domain` holds pure functions so they can run unchanged inside server-side, transactional operations later:

- `progression.ts`: current level, the gap to the next level, episode unlocks, and maximum attainable XP. XP never bypasses academic requirements.
- `xp-ledger.ts`: an append-only ledger. Award amounts are derived from the versioned rule set, never sent by the client. Idempotency keys prevent duplicate awards, and corrections are compensating transactions that keep history intact.

## Database

The same rules are enforced again inside PostgreSQL (functions plus row-level security) so that no client can bypass them. See [database.md](database.md). `src/domain` stays as the fast, dependency-free reference implementation; the SQL functions mirror it and both are tested.

## Rules for the next packages

- XP awards, clue releases and unlock checks must run on the server, behind authorisation, in a database transaction with a unique constraint on the idempotency key.
- Locked story content must never be sent to a client that has not met the unlock rules. The public Evidence Board uses a clearly labelled demonstration state only.
- Public pages make no third-party requests (fonts are self-hosted, no analytics yet).
