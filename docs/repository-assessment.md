# RFL-INIT-001 — Repository assessment

Date: 7 December 2026

## Starting state

| Item | Finding |
|---|---|
| Commits | 1 (`Initial commit`) |
| Files | `README.md` only (one-line description) |
| Existing stack | None |
| AGENTS.md / CLAUDE.md | None before this work package |
| Database schemas / migrations | None |
| Authentication / permissions | None |
| Tests | None |
| Technical debt | None — greenfield |

Because nothing existed to preserve, the preferred greenfield stack from the product skill (§31) was adopted.

## Stack selected

| Concern | Choice | Status |
|---|---|---|
| Framework | Next.js 16.5 (App Router, Cache Components, Partial Prefetching) | In use |
| Language | TypeScript (strict) | In use |
| Styling | Tailwind CSS 4 with RoboForgeLab design tokens | In use |
| Validation | Zod 4 | In use (content schemas) |
| Unit tests | Vitest 5 | In use |
| Fonts | Space Grotesk + Inter, self-hosted (`src/app/fonts`) | In use |
| UI primitives | shadcn/ui | Deferred — not needed until forms and portals |
| Database | PostgreSQL (Supabase-compatible migrations, RLS) | In use locally — see docs/database.md |
| Auth / storage | Supabase Auth + Supabase Storage | Not started — needs a Supabase project |
| Payments | Stripe | Not started — prices not approved |
| E2E tests | Playwright | Not started — first flows need auth |
| CI | GitHub Actions | Added (`.github/workflows/ci.yml`) |

Notes:

- `next` 16 renamed Middleware to **Proxy** (`src/proxy.ts`).
- With Cache Components, unknown dynamic slugs stream the not-found UI after the static shell (HTTP 200). `src/proxy.ts` returns a real 404 for unknown course, project and academy slugs.
- `@types/node` is on v22 to match the Node 22 runtime and Vitest 5's peer requirement.

## Blockers and open decisions

1. **Competitor verification (skill §3, §11).** The 16 module titles are the skill's provisional list. They have not been verified against NuelsLab, so every module is marked `provisional: true` and labelled as provisional on the site.
2. **Supabase project and credentials** are needed for sign-in (Supabase Auth) and hosted data. The schema, rules and access policies already run on local PostgreSQL; a hosted project is needed before real accounts, the portals or live bookings.
3. **Membership prices** (£19.99 / £79 / £129) are proposals and must not be published until approved. No pricing page has been built.
4. **Legal and safeguarding pages** (`/privacy`, `/terms`, `/safeguarding`, …) need professional review before publication. No policy text has been written; the footer says policies are in preparation.
5. **Instructor profiles and student showcase** need real, consented data. Those homepage sections are intentionally omitted until it exists.
6. **Taster booking** needs persistence, capacity and notifications. `/book-taster` explains the process and states that booking is not open yet. It contains no form that pretends to work.
7. **Brand assets.** No approved logo or artwork was found. A text wordmark is used until approved assets are supplied.
