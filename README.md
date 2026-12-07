# RoboForgeLab

**Learn. Build. Investigate. Innovate.**

An instructor-led robotics, AI and innovation academy for ages 7–18, supported by a gamified digital world. Season 1 of the learning adventure is *The Forge Protocol*.

## Getting started

Requires Node.js 22.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type check |
| `npm test` | Unit tests (Vitest) |
| `npm run db:reset` | Rebuild the local database: migrate, seed, dev fixtures |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:status` | Show applied migrations and row counts |
| `npm run db:seed:generate` | Regenerate `supabase/seed.sql` from `src/content` |
| `npm run test:db` | Database integration tests (needs PostgreSQL) |

## What's here

- **Public website**: home, academy (Junior/Senior/curriculum), the 16-module course library, four engineering projects, *The Forge Protocol* adventure, parents' page and taster information.
- **Canonical content**: curriculum, story, levels, builds, houses and XP rules as versioned, Zod-validated data in `src/content`.
- **Domain rules**: progression, episode unlocks, the XP ledger and XP reachability in `src/domain`, with tests.
- **Database**: PostgreSQL/Supabase migrations, server-side functions and row-level security in `supabase/`. See [docs/database.md](docs/database.md) for local setup.

## Documentation

- [Repository assessment and blockers](docs/repository-assessment.md)
- [Architecture](docs/architecture.md)
- [Progression and XP analysis](docs/progression-xp-analysis.md)
- [Database](docs/database.md)

Module titles, equipment lists, session lengths and level requirements are **proposals** pending academic review.
