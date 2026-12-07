import { describe, expect, it } from "vitest";
import { domains, tracks } from "@/content/academy";
import { modules } from "@/content/curriculum";
import { builds, houses, levels, xpRules } from "@/content/progression";
import { demoRecoveredFragments, episodes, evidenceFragments, seasonOne } from "@/content/season-one";
import {
  buildSchema,
  domainSchema,
  episodeSchema,
  evidenceFragmentSchema,
  houseSchema,
  levelSchema,
  moduleSchema,
  seasonSchema,
  trackSchema,
  xpRuleSetSchema,
} from "./schemas";

const unique = <T,>(xs: T[]) => new Set(xs).size === xs.length;

describe("canonical content validates against schemas", () => {
  it.each([
    ["domains", domains, domainSchema],
    ["tracks", tracks, trackSchema],
    ["modules", modules, moduleSchema],
    ["evidence", evidenceFragments, evidenceFragmentSchema],
    ["episodes", episodes, episodeSchema],
    ["levels", levels, levelSchema],
    ["builds", builds, buildSchema],
    ["houses", houses, houseSchema],
  ] as const)("%s", (_name, items, schema) => {
    for (const item of items) expect(() => schema.parse(item)).not.toThrow();
  });

  it("season and XP rules", () => {
    expect(() => seasonSchema.parse(seasonOne)).not.toThrow();
    expect(() => xpRuleSetSchema.parse(xpRules)).not.toThrow();
  });
});

describe("canonical spec invariants", () => {
  it("has the six academic domains", () => {
    expect(domains.map((d) => d.id).sort()).toEqual(["ai", "cv", "ml", "programming", "research", "robotics"]);
  });

  it("has 16 modules with unique ids, slugs and clues, covering every domain", () => {
    expect(modules).toHaveLength(16);
    expect(unique(modules.map((m) => m.id))).toBe(true);
    expect(unique(modules.map((m) => m.slug))).toBe(true);
    expect(unique(modules.map((m) => m.clue))).toBe(true);
    for (const d of domains) expect(modules.some((m) => m.domain === d.id)).toBe(true);
  });

  it("keeps modules provisional until verified", () => {
    for (const m of modules) expect(m.provisional).toBe(true);
  });

  it("module prerequisites reference earlier modules (no cycles)", () => {
    for (const m of modules) {
      for (const pre of m.prerequisites) {
        const p = modules.find((x) => x.id === pre);
        expect(p, `${m.id} -> ${pre}`).toBeDefined();
        expect(p!.number).toBeLessThan(m.number);
      }
    }
  });

  it("links each of the six fragments to exactly one module in the matching domain", () => {
    expect(evidenceFragments).toHaveLength(6);
    for (const f of evidenceFragments) {
      const releasing = modules.filter((m) => m.recoversFragment === f.id);
      expect(releasing).toHaveLength(1);
      expect(releasing[0].id).toBe(f.releasedBy);
      expect(releasing[0].domain).toBe(f.domain);
    }
  });

  it("has six episodes with canonical titles and one finale", () => {
    expect(episodes.map((e) => e.title)).toEqual([
      "The Silent Signal",
      "The Forgotten Prototype",
      "The Broken Instructions",
      "The Missing Memory",
      "Through the Robot's Eyes",
      "The Awakening of FORGE-01",
    ]);
    expect(episodes.filter((e) => e.isFinale)).toHaveLength(1);
  });

  it("episode unlock rules reference real modules, fragments and builds", () => {
    for (const e of episodes) {
      for (const m of e.unlock.modules) expect(modules.some((x) => x.id === m)).toBe(true);
      for (const f of e.unlock.fragments) expect(evidenceFragments.some((x) => x.id === f)).toBe(true);
      for (const b of e.unlock.builds) expect(builds.some((x) => x.slug === b)).toBe(true);
    }
  });

  it("has six levels with canonical names and thresholds", () => {
    expect(levels.map((l) => [l.name, l.xpThreshold])).toEqual([
      ["Explorer", 0],
      ["Builder", 1000],
      ["Inventor", 2500],
      ["Engineer", 4500],
      ["Innovator", 7000],
      ["Researcher", 10000],
    ]);
  });

  it("level requirements reference real modules and builds", () => {
    for (const l of levels) {
      for (const m of l.requirements.modules) expect(modules.some((x) => x.id === m)).toBe(true);
      for (const b of l.requirements.builds) expect(builds.some((x) => x.slug === b)).toBe(true);
    }
  });

  it("has the four canonical builds and houses", () => {
    expect(builds.map((b) => b.title)).toEqual(["Scout Rover", "Forge Arm", "Vision Rover", "FORGE-01"]);
    expect(houses.map((h) => h.name)).toEqual(["House Atlas", "House Nexus", "House Optix", "House Nova"]);
    expect(unique(houses.map((h) => h.monogram))).toBe(true);
  });

  it("uses the canonical XP values", () => {
    expect(xpRules.awards).toEqual({
      class_completed: 100,
      competency_assessment_passed: 150,
      mystery_clue_discovered: 200,
      robot_build_completed: 350,
      house_challenge_completed: 400,
      research_project_completed: 600,
    });
  });

  it("demo Evidence Board shows three recovered and three locked fragments", () => {
    expect(demoRecoveredFragments).toHaveLength(3);
    expect(evidenceFragments.length - demoRecoveredFragments.length).toBe(3);
  });
});
