import type { Client } from "pg";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { modules } from "@/content/curriculum";
import { xpRules } from "@/content/progression";
import { asAnon, asServer, asUser, errorOf, ids, scalar, testClient } from "./test/helpers";

let c: Client;

beforeAll(async () => {
  c = await testClient();
});
afterAll(async () => {
  await c.end();
});
// Every test runs in a transaction that is rolled back, so tests are independent.
beforeEach(async () => {
  await c.query("begin");
});
afterEach(async () => {
  await c.query("rollback");
});

// Server-side operations, called as service_role like trusted server code.
const complete = (learner: string, mod: string, actor = ids.instructor) =>
  asServer(c, () => c.query("select public.record_module_completion($1, $2, $3)", [learner, mod, actor]));
const pass = (learner: string, mod: string, actor = ids.instructor) =>
  asServer(c, () => c.query("select public.record_assessment($1, $2, true, $3, 'automated')", [learner, mod, actor]));
const xp = (learner: string) => scalar<number>(c, "select public.learner_xp_total($1)", [learner]);
const level = (learner: string) => scalar<string>(c, "select (public.learner_level($1)).id", [learner]);

async function completeAndPass(learner: string, upTo: number) {
  for (const m of modules.filter((x) => x.number <= upTo)) {
    await complete(learner, m.id);
    await pass(learner, m.id);
  }
}

describe("schema safety", () => {
  it("enables row-level security on every public table", async () => {
    const { rows } = await c.query("select tablename from pg_tables where schemaname = 'public' and not rowsecurity");
    expect(rows).toEqual([]);
  });

  it("gives clients no write access except their own display name", async () => {
    const { rows } = await c.query(`
      select grantee, table_name, privilege_type from information_schema.role_table_grants
      where table_schema = 'public' and grantee in ('anon', 'authenticated') and privilege_type <> 'SELECT'`);
    const { rows: cols } = await c.query(`
      select grantee, table_name, column_name from information_schema.column_privileges
      where table_schema = 'public' and grantee in ('anon', 'authenticated') and privilege_type = 'UPDATE'`);
    expect(rows).toEqual([]);
    expect(cols).toEqual([{ grantee: "authenticated", table_name: "profiles", column_name: "display_name" }]);
  });

  it("does not let clients call write functions", async () => {
    for (const who of ["anon", "authenticated"] as const) {
      const msg = await errorOf(
        c,
        `set local role ${who}; select public.award_xp('${ids.junior}', 'class_completed', 'module:mod-01', 'automated', null)`,
      );
      expect(msg).toMatch(/permission denied/);
      await c.query("reset role");
    }
  });
});

describe("seeded canonical content", () => {
  it("matches src/content", async () => {
    expect(await scalar(c, "select count(*)::int from public.curriculum_modules")).toBe(16);
    expect(await scalar(c, "select count(*)::int from public.episodes")).toBe(6);
    expect(await scalar(c, "select count(*)::int from public.evidence_fragments")).toBe(6);
    expect(await scalar(c, "select string_agg(name, ',' order by number) from public.progression_levels")).toBe(
      "Explorer,Builder,Inventor,Engineer,Innovator,Researcher",
    );
    const { rows } = await c.query(`
      select a.event_type, a.amount from public.xp_rule_awards a
      join public.xp_rule_sets s on s.version = a.rule_version and s.is_active`);
    expect(Object.fromEntries(rows.map((r) => [r.event_type, r.amount]))).toEqual(xpRules.awards);
  });
});

describe("XP ledger", () => {
  it("awards a verified achievement exactly once, at the rule-set amount", async () => {
    await complete(ids.junior, "mod-01");
    await complete(ids.junior, "mod-01");
    await asServer(c, () =>
      c.query("select public.award_xp($1, 'class_completed', 'module:mod-01', 'automated', $2)", [ids.junior, ids.instructor]),
    );
    expect(await scalar(c, "select count(*)::int from public.xp_transactions where learner_id = $1", [ids.junior])).toBe(1);
    expect(await xp(ids.junior)).toBe(100);
    expect(await scalar(c, "select rule_version from public.xp_transactions where learner_id = $1", [ids.junior])).toBe("1.0.0");
  });

  it("corrects through a compensating transaction without rewriting history", async () => {
    await complete(ids.junior, "mod-01");
    const tx = await scalar<string>(c, "select id from public.xp_transactions where learner_id = $1", [ids.junior]);
    await asServer(c, () => c.query("select public.correct_xp($1, $2, 'Recorded for the wrong learner')", [tx, ids.admin]));
    expect(await xp(ids.junior)).toBe(0);
    expect(await scalar(c, "select count(*)::int from public.xp_transactions where learner_id = $1", [ids.junior])).toBe(2);
    expect(await errorOf(c, "select public.correct_xp($1, $2, 'again')", [tx, ids.admin])).toMatch(/already been corrected/);
    expect(await errorOf(c, "select public.correct_xp($1, $2, '  ')", [tx, ids.admin])).toMatch(/needs a reason/);
  });

  it("writes an audit entry for each award", async () => {
    await complete(ids.junior, "mod-01");
    expect(await scalar(c, "select count(*)::int from public.audit_log where action = 'xp.award'")).toBe(1);
  });
});

describe("evidence release", () => {
  it("needs both completion and a passed assessment before releasing a clue", async () => {
    await complete(ids.junior, "mod-01");
    expect(await scalar(c, "select count(*)::int from public.clue_discoveries where learner_id = $1", [ids.junior])).toBe(0);

    await asServer(c, () =>
      c.query("select public.record_assessment($1, 'mod-01', false, $2, 'automated')", [ids.junior, ids.instructor]),
    );
    expect(await scalar(c, "select count(*)::int from public.clue_discoveries where learner_id = $1", [ids.junior])).toBe(0);

    await pass(ids.junior, "mod-01");
    expect(await scalar(c, "select count(*)::int from public.clue_discoveries where learner_id = $1", [ids.junior])).toBe(1);
    expect(await xp(ids.junior)).toBe(100 + 150 + 200);
  });

  it("releases the matching evidence fragment from its module", async () => {
    await completeAndPass(ids.junior, 5);
    const { rows } = await c.query("select fragment_id from public.fragment_discoveries where learner_id = $1", [ids.junior]);
    expect(rows).toEqual([{ fragment_id: "robot-blueprint" }]);
  });

  it("enforces module prerequisites", async () => {
    expect(await errorOf(c, "select public.record_module_completion($1, 'mod-02', $2)", [ids.junior, ids.instructor])).toMatch(
      /Prerequisites not completed: mod-01/,
    );
  });

  it("shows locked story content only to the learner who recovered it", async () => {
    const reveals = (who: string) =>
      asUser(c, who, async () => (await c.query("select fragment_id from public.evidence_fragment_reveals")).rows);
    expect(await reveals(ids.junior)).toEqual([]);
    await completeAndPass(ids.junior, 5);
    expect(await reveals(ids.junior)).toEqual([{ fragment_id: "robot-blueprint" }]);
    expect(await reveals(ids.senior)).toEqual([]);
    expect(await asAnon(c, async () => (await c.query("select * from public.evidence_fragment_reveals")).rows)).toEqual([]);
  });
});

describe("progression", () => {
  it("never lets XP alone bypass academic requirements", async () => {
    for (let i = 1; i <= 3; i++) {
      await asServer(c, () =>
        c.query("select public.award_xp($1, 'research_project_completed', $2, 'instructor_verified', $3)", [
          ids.junior,
          `research:project-${i}`,
          ids.instructor,
        ]),
      );
    }
    expect(await xp(ids.junior)).toBe(1800);
    expect(await level(ids.junior)).toBe("explorer");

    await complete(ids.junior, "mod-01");
    await complete(ids.junior, "mod-06");
    expect(await level(ids.junior)).toBe("builder");
  });

  it("requires verification by an instructor who teaches the learner", async () => {
    expect(await errorOf(c, "select public.verify_level($1, 'inventor', $2)", [ids.senior, ids.instructor])).toMatch(
      /does not teach/,
    );
    await asServer(c, () => c.query("select public.verify_level($1, 'inventor', $2)", [ids.junior, ids.instructor]));
    expect(await scalar(c, "select count(*)::int from public.level_verifications where learner_id = $1", [ids.junior])).toBe(1);
  });

  it("validates builds only by the learner's instructor and after prerequisites", async () => {
    expect(await errorOf(c, "select public.record_build_completion($1, 'scout-rover', $2)", [ids.junior, ids.instructor])).toMatch(
      /Prerequisites not completed/,
    );
    await completeAndPass(ids.junior, 8);
    expect(await errorOf(c, "select public.record_build_completion($1, 'scout-rover', $2)", [ids.junior, ids.guardian])).toMatch(
      /does not teach/,
    );
    await asServer(c, () => c.query("select public.record_build_completion($1, 'scout-rover', $2)", [ids.junior, ids.instructor]));
    expect(await scalar(c, "select count(*)::int from public.build_completions where learner_id = $1", [ids.junior])).toBe(1);
  });

  it("unlocks houses at Level 2 only", async () => {
    expect(await errorOf(c, "select public.join_house($1, 'atlas')", [ids.junior])).toMatch(/Level 2/);
    await completeAndPass(ids.junior, 6); // 6 modules × 450 XP, includes mod-01 and mod-06
    expect(await level(ids.junior)).toBe("builder");
    await asServer(c, () => c.query("select public.join_house($1, 'atlas')", [ids.junior]));
    expect(await scalar(c, "select house_slug from public.house_memberships where learner_id = $1", [ids.junior])).toBe("atlas");
  });
});

describe("episode unlocks", () => {
  const unlocked = (ep: string) => scalar<boolean>(c, "select public.episode_unlocked($1, $2)", [ids.junior, ep]);

  it("follows the season rules", async () => {
    expect(await unlocked("the-silent-signal")).toBe(true);
    expect(await unlocked("the-forgotten-prototype")).toBe(true);
    expect(await unlocked("the-broken-instructions")).toBe(false);
    expect(await unlocked("the-awakening-of-forge-01")).toBe(false);

    await completeAndPass(ids.junior, 9);
    expect(await unlocked("the-broken-instructions")).toBe(true);
    // Finale still needs Level 5, every fragment and the Vision Rover build.
    expect(await unlocked("the-awakening-of-forge-01")).toBe(false);
  });
});

describe("access control between accounts", () => {
  const visibleLearners = (who: string) =>
    asUser(c, who, async () => (await c.query("select id from public.learners order by id")).rows.map((r) => r.id));

  it("limits who can see each learner", async () => {
    expect(await visibleLearners(ids.junior)).toEqual([ids.junior]);
    expect(await visibleLearners(ids.senior)).toEqual([ids.senior]);
    expect(await visibleLearners(ids.guardian)).toEqual([ids.junior]);
    expect(await visibleLearners(ids.instructor)).toEqual([ids.junior]);
    expect(await visibleLearners(ids.admin)).toEqual([ids.junior, ids.senior]);
    expect(await asAnon(c, async () => (await c.query("select * from public.learners")).rows)).toEqual([]);
    expect(await asAnon(c, async () => (await c.query("select * from public.profiles")).rows)).toEqual([]);
  });

  it("keeps XP and progress private to authorised viewers", async () => {
    await complete(ids.junior, "mod-01");
    await complete(ids.senior, "mod-01");
    const seen = (who: string) =>
      asUser(c, who, async () => (await c.query("select distinct learner_id from public.xp_transactions order by 1")).rows.map((r) => r.learner_id));
    expect(await seen(ids.junior)).toEqual([ids.junior]);
    expect(await seen(ids.senior)).toEqual([ids.senior]);
    expect(await seen(ids.guardian)).toEqual([ids.junior]);
  });

  it("rejects progress summaries for learners the caller may not see", async () => {
    const summary = await asUser(c, ids.guardian, async () =>
      (await c.query("select * from public.progress_summary($1)", [ids.junior])).rows[0],
    );
    expect(summary).toMatchObject({ xp: 0, level_id: "explorer" });
    await c.query("savepoint s");
    await expect(
      asUser(c, ids.guardian, () => c.query("select * from public.progress_summary($1)", [ids.senior])),
    ).rejects.toThrow(/Not authorised/);
    await c.query("rollback to savepoint s");
  });

  it("does not show learners their classmates", async () => {
    const rows = await asUser(c, ids.junior, async () => (await c.query("select learner_id from public.cohort_learners")).rows);
    expect(rows).toEqual([{ learner_id: ids.junior }]);
  });

  it("blocks direct writes and only allows renaming yourself", async () => {
    expect(
      await errorOf(
        c,
        `set local role authenticated; select set_config('request.jwt.claims', '{"sub":"${ids.junior}"}', true);
         insert into public.xp_transactions (learner_id, kind, event_type, source_entity, amount, verification, rule_version, idempotency_key)
         values ('${ids.junior}', 'award', 'class_completed', 'x', 9999, 'automated', '1.0.0', 'forged')`,
      ),
    ).toMatch(/permission denied/);
    await c.query("reset role");

    const updated = await asUser(c, ids.junior, async () => {
      const own = await c.query("update public.profiles set display_name = 'Ada' where id = $1", [ids.junior]);
      const other = await c.query("update public.profiles set display_name = 'Hacked' where id = $1", [ids.senior]);
      return [own.rowCount, other.rowCount];
    });
    expect(updated).toEqual([1, 0]);
  });

  it("hides unpublished curriculum from the public but not from content staff", async () => {
    expect(await asAnon(c, async () => (await c.query("select id from public.curriculum_modules")).rows)).toEqual([]);
    expect(await asUser(c, ids.admin, async () => (await c.query("select id from public.curriculum_modules")).rowCount)).toBe(16);
  });
});

describe("taster booking", () => {
  const sessionFor = (track: string) =>
    scalar<string>(c, "select id from public.taster_sessions where track_id = $1 order by starts_at limit 1", [track]);
  const book = (session: string, email: string) =>
    asServer(c, () => c.query("select public.book_taster($1, 'A Parent', $2, 'Sam')", [session, email]));

  it("lists upcoming sessions with seats left to the public", async () => {
    const rows = await asAnon(c, async () => (await c.query("select * from public.available_taster_sessions()")).rows);
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.seats_left > 0)).toBe(true);
  });

  it("prevents double booking and over-booking", async () => {
    const s = await sessionFor("senior");
    await book(s, "parent@example.test");
    expect(await errorOf(c, "select public.book_taster($1, 'A Parent', 'PARENT@example.test')", [s])).toMatch(/already_booked/);

    await c.query("update public.taster_sessions set capacity = 2 where id = $1", [s]);
    await book(s, "second@example.test");
    expect(await errorOf(c, "select public.book_taster($1, 'Third', 'third@example.test')", [s])).toMatch(/session_full/);
  });

  it("refuses past or closed sessions", async () => {
    const s = await sessionFor("junior");
    await c.query("update public.taster_sessions set is_open = false where id = $1", [s]);
    expect(await errorOf(c, "select public.book_taster($1, 'A Parent', 'p@example.test')", [s])).toMatch(/session_unavailable/);
  });

  it("keeps parents' booking details away from the public and learners", async () => {
    await book(await sessionFor("junior"), "parent@example.test");
    expect(await asAnon(c, async () => (await c.query("select * from public.taster_bookings")).rows)).toEqual([]);
    expect(await asUser(c, ids.junior, async () => (await c.query("select * from public.taster_bookings")).rows)).toEqual([]);
    expect(await asUser(c, ids.admin, async () => (await c.query("select * from public.taster_bookings")).rowCount)).toBe(1);
    expect(await errorOf(c, "set local role anon; select public.book_taster(gen_random_uuid(), 'x', 'x@example.test')")).toMatch(
      /permission denied/,
    );
    await c.query("reset role");
  });
});
