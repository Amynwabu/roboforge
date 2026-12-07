# Database

PostgreSQL, structured for Supabase (skill §31–§34). Everything lives in `supabase/`:

```
supabase/
  migrations/            Versioned schema — the same files run locally and on Supabase
    …_core_schema.sql        Tables, constraints, indexes
    …_functions.sql          Server-side operations and access helpers
    …_row_level_security.sql RLS on every table, client grants
  seed.sql               GENERATED from src/content — canonical curriculum and story
  local/
    supabase-shim.sql    Minimal auth schema + roles so migrations run on plain Postgres
    dev-fixtures.sql     Fictional local accounts (never for staging or production)
  config.jsonc           Supabase CLI configuration
```

## Running it locally

You need PostgreSQL 16+ listening on port 54322 (the Supabase CLI's local port), or Docker.

**Option A: plain PostgreSQL** (what CI uses)

```bash
cp .env.example .env.local     # adjust DATABASE_URL if needed
npm run db:reset               # drop, migrate, seed, add dev fixtures
npm run db:status
npm run test:db                # integration tests in a throwaway database
```

`db:reset` refuses to touch any host other than localhost, and refuses to drop a database called `postgres`.

**Option B: full Supabase stack** (Docker)

```bash
npx supabase start             # applies migrations/ and seed.sql automatically
npx supabase db reset          # rebuild
```

The dev fixtures are not applied by the Supabase CLI. To load them, run `psql "$DATABASE_URL" -f supabase/local/dev-fixtures.sql`.

## Content: one source of truth

`supabase/seed.sql` is generated from `src/content/*.ts` by `npm run db:seed:generate`. A unit test fails if the committed file is out of date, so the website and the database never drift apart. Edit content in `src/content`, never in `seed.sql`.

All content is currently `draft`. Row-level security hides draft modules, builds and episodes from the public API until they are published (skill §36). Content staff can still see them.

## How the rules are enforced

| Rule (skill) | Where |
|---|---|
| Clients never write learner records | RLS + grants: `anon`/`authenticated` have SELECT only (plus renaming themselves). Writes go through `SECURITY DEFINER` functions executable only by `service_role`. |
| XP awarded once, from versioned rules | `award_xp()`: amount comes from the active `xp_rule_sets`; unique `idempotency_key`; every award is audited. |
| Corrections never rewrite history | `correct_xp()` inserts a compensating transaction; a unique constraint stops double corrections; a reason is required. |
| Evidence needs completion **and** demonstrated understanding | `release_module_evidence()` runs only when both a completion and a passed assessment exist. Clue discoveries are separate rows from XP. |
| Locked story content is not exposed by API | Fragment reveal text lives in `evidence_fragment_reveals`, readable only by learners who recovered it. |
| XP alone never bypasses requirements | `learner_level()` checks XP, required modules, builds and instructor verification, level by level. |
| Instructors act only on assigned learners | `instructor_teaches()` is checked by `record_build_completion`, `verify_level` and instructor-verified assessments. |
| Learners, guardians and instructors see only their own scope | `can_view_learner()` in every learner-record policy. Learners cannot see classmates. |
| Houses unlock at Level 2 | `join_house()` |
| Taster capacity and no double booking | `book_taster()` locks the session row; a unique index on `(session, lower(email))`. |
| Minimal child data | `learners` stores only the track; bookings take a parent's name and email and an optional child first name. |

`npm run test:db` checks each of these against a real PostgreSQL (26 tests), including cross-account isolation as anon, learner, guardian, instructor and admin.

## Using it from the app (next step)

Server code will call the functions with a service-role connection, after authenticating the user and checking their role. Browsers will only ever use the anon key with RLS. No app code uses the database yet; the public site still renders from `src/content`.

## Changing the schema

Add a new timestamped file to `supabase/migrations/`. Never edit a migration that has been applied to a shared or hosted database. Before this branch is merged, the three initial migrations can still be edited, since nothing outside local development has run them. New tables are blocked by a test until RLS is enabled on them.
