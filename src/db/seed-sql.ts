import { domains, tracks } from "@/content/academy";
import { modules } from "@/content/curriculum";
import { builds, houses, levels, xpRules } from "@/content/progression";
import { episodes, evidenceFragments, seasonOne } from "@/content/season-one";

/**
 * Builds supabase/seed.sql from the canonical content in src/content, so the
 * website and the database always share one source of truth. Regenerate with
 * `npm run db:seed:generate`; a test fails if the committed file is stale.
 */

type Value = string | number | boolean | null | undefined;

function lit(v: Value): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "true" : "false";
  return `'${v.replace(/'/g, "''")}'`;
}

function insert(table: string, columns: string[], rows: Value[][]): string {
  if (rows.length === 0) return "";
  const values = rows.map((r) => `  (${r.map(lit).join(", ")})`).join(",\n");
  return `insert into public.${table} (${columns.join(", ")}) values\n${values};\n`;
}

export function buildSeedSql(): string {
  const parts: string[] = [
    "-- GENERATED FILE — do not edit by hand.",
    "-- Source: src/content/*.ts · Generator: src/db/seed-sql.ts · Regenerate: npm run db:seed:generate",
    "",
    "begin;",
    "",
  ];

  parts.push(
    insert(
      "academic_domains",
      ["id", "slug", "name", "short_name", "summary"],
      domains.map((d) => [d.id, d.slug, d.name, d.shortName, d.summary]),
    ),
    insert(
      "age_tracks",
      ["id", "name", "age_min", "age_max", "session_minutes", "cohort_min", "cohort_max"],
      tracks.map((t) => [t.id, t.name, t.ageMin, t.ageMax, t.sessionMinutes, t.cohortMin, t.cohortMax]),
    ),
    insert(
      "seasons",
      ["id", "number", "title", "central_system", "case_id", "premise", "content_version"],
      [[seasonOne.id, seasonOne.number, seasonOne.title, seasonOne.centralSystem, seasonOne.caseId, seasonOne.premise, seasonOne.version]],
    ),
    insert(
      "curriculum_modules",
      ["id", "number", "slug", "title", "domain_id", "provisional", "summary", "junior_variant", "senior_variant", "clue", "status", "content_version"],
      modules.map((m) => [m.id, m.number, m.slug, m.title, m.domain, m.provisional, m.summary, m.variants.junior, m.variants.senior, m.clue, m.status, m.version]),
    ),
    insert(
      "module_learning_outcomes",
      ["module_id", "position", "outcome"],
      modules.flatMap((m) => m.learningOutcomes.map((o, i) => [m.id, i + 1, o])),
    ),
    insert(
      "module_prerequisites",
      ["module_id", "prerequisite_id"],
      modules.flatMap((m) => m.prerequisites.map((p) => [m.id, p])),
    ),
    insert(
      "evidence_fragments",
      ["id", "season_id", "position", "title", "domain_id", "released_by_module_id"],
      evidenceFragments.map((f) => [f.id, seasonOne.id, f.order, f.title, f.domain, f.releasedBy]),
    ),
    insert(
      "evidence_fragment_reveals",
      ["fragment_id", "reveal_text"],
      evidenceFragments.map((f) => [f.id, f.revealSummary]),
    ),
    insert(
      "progression_levels",
      ["id", "number", "name", "xp_threshold", "summary", "mystery_hook", "requires_instructor_verification"],
      levels.map((l) => [l.id, l.number, l.name, l.xpThreshold, l.summary, l.mysteryHook, l.requirements.instructorVerification]),
    ),
    insert(
      "level_unlocks",
      ["level_id", "position", "label"],
      levels.flatMap((l) => l.unlocks.map((u, i) => [l.id, i + 1, u])),
    ),
    insert(
      "engineering_builds",
      ["slug", "position", "title", "focus", "narrative_outcome", "brief", "simulation_alternative", "status", "content_version"],
      builds.map((b) => [b.slug, b.order, b.title, b.focus, b.narrativeOutcome, b.brief, b.simulationAlternative, b.status, b.version]),
    ),
    insert(
      "build_prerequisites",
      ["build_slug", "module_id"],
      builds.flatMap((b) => b.prerequisites.map((m) => [b.slug, m])),
    ),
    insert(
      "level_required_modules",
      ["level_id", "module_id"],
      levels.flatMap((l) => l.requirements.modules.map((m) => [l.id, m])),
    ),
    insert(
      "level_required_builds",
      ["level_id", "build_slug"],
      levels.flatMap((l) => l.requirements.builds.map((b) => [l.id, b])),
    ),
    insert(
      "episodes",
      ["id", "season_id", "number", "title", "synopsis", "learning_objective", "is_finale", "min_level_id", "status", "content_version"],
      episodes.map((e) => [e.slug, e.seasonId, e.number, e.title, e.synopsis, e.learningObjective, e.isFinale, e.unlock.minLevel ?? null, e.status, e.version]),
    ),
    insert(
      "episode_required_modules",
      ["episode_id", "module_id"],
      episodes.flatMap((e) => e.unlock.modules.map((m) => [e.slug, m])),
    ),
    insert(
      "episode_required_fragments",
      ["episode_id", "fragment_id"],
      episodes.flatMap((e) => e.unlock.fragments.map((f) => [e.slug, f])),
    ),
    insert(
      "episode_required_builds",
      ["episode_id", "build_slug"],
      episodes.flatMap((e) => e.unlock.builds.map((b) => [e.slug, b])),
    ),
    insert("houses", ["slug", "name", "strengths", "monogram"], houses.map((h) => [h.slug, h.name, h.strengths, h.monogram])),
    insert("xp_rule_sets", ["version", "is_active"], [[xpRules.version, true]]),
    insert(
      "xp_rule_awards",
      ["rule_version", "event_type", "amount", "label"],
      Object.entries(xpRules.awards).map(([event, amount]) => [
        xpRules.version,
        event,
        amount,
        xpRules.labels[event as keyof typeof xpRules.labels],
      ]),
    ),
  );

  parts.push("commit;", "");
  return parts.filter((p) => p !== "").join("\n") + "\n";
}
