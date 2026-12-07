import { describe, expect, it } from "vitest";
import { modules } from "@/content/curriculum";
import { builds, levels, seasonActivityPlan, xpRules } from "@/content/progression";
import { episodes } from "@/content/season-one";
import {
  currentLevel,
  emptyProgress,
  isEpisodeUnlocked,
  maxAttainableXp,
  nextLevel,
  type LearnerProgress,
} from "./progression";
import type { EvidenceFragmentId, LevelId } from "./schemas";

function progress(p: Partial<{
  xp: number;
  modules: string[];
  builds: string[];
  fragments: EvidenceFragmentId[];
  verified: LevelId[];
}>): LearnerProgress {
  return {
    xp: p.xp ?? 0,
    completedModules: new Set(p.modules ?? []),
    completedBuilds: new Set(p.builds ?? []),
    recoveredFragments: new Set(p.fragments ?? []),
    instructorVerifiedLevels: new Set(p.verified ?? []),
  };
}

const allModules = modules.map((m) => m.id);
const allBuilds = builds.map((b) => b.slug);
const allLevels = levels.map((l) => l.id);
const allFragments: EvidenceFragmentId[] = [
  "robot-blueprint", "encrypted-code", "intelligence-directive",
  "missing-dataset", "hidden-image", "final-research-record",
];

describe("progression engine", () => {
  it("starts every learner as Explorer", () => {
    expect(currentLevel(levels, emptyProgress()).id).toBe("explorer");
  });

  it("XP alone never bypasses academic requirements", () => {
    const p = progress({ xp: 50_000 });
    expect(currentLevel(levels, p).id).toBe("explorer");
    const gap = nextLevel(levels, p)!;
    expect(gap.level.id).toBe("builder");
    expect(gap.xpNeeded).toBe(0);
    expect(gap.missingModules).toEqual(["mod-01", "mod-06"]);
  });

  it("reaches Builder with XP and required classes", () => {
    expect(currentLevel(levels, progress({ xp: 1000, modules: ["mod-01", "mod-06"] })).id).toBe("builder");
    expect(currentLevel(levels, progress({ xp: 999, modules: ["mod-01", "mod-06"] })).id).toBe("explorer");
  });

  it("requires instructor verification from Inventor upwards", () => {
    const base = { xp: 2500, modules: ["mod-01", "mod-06", "mod-04", "mod-09"], builds: ["scout-rover"] };
    expect(currentLevel(levels, progress(base)).id).toBe("builder");
    expect(nextLevel(levels, progress(base))!.needsInstructorVerification).toBe(true);
    expect(currentLevel(levels, progress({ ...base, verified: ["inventor"] })).id).toBe("inventor");
  });

  it("levels are sequential: meeting Engineer does not skip an unmet Inventor", () => {
    const p = progress({
      xp: 4500,
      modules: ["mod-01", "mod-06", "mod-05", "mod-12", "mod-14"],
      builds: ["forge-arm"],
      verified: ["engineer"],
    });
    expect(currentLevel(levels, p).id).toBe("builder");
  });

  it("a fully complete learner reaches Researcher", () => {
    const p = progress({ xp: 10_000, modules: allModules, builds: allBuilds, verified: allLevels });
    expect(currentLevel(levels, p).id).toBe("researcher");
    expect(nextLevel(levels, p)).toBeNull();
  });
});

describe("episode unlocks", () => {
  const byNumber = (n: number) => episodes.find((e) => e.number === n)!;

  it("episodes 1 and 2 are available from the start", () => {
    expect(isEpisodeUnlocked(byNumber(1), levels, emptyProgress())).toBe(true);
    expect(isEpisodeUnlocked(byNumber(2), levels, emptyProgress())).toBe(true);
  });

  it.each([
    [3, "mod-09"],
    [4, "mod-12"],
    [5, "mod-15"],
  ])("episode %i unlocks after %s", (n, mod) => {
    expect(isEpisodeUnlocked(byNumber(n), levels, emptyProgress())).toBe(false);
    expect(isEpisodeUnlocked(byNumber(n), levels, progress({ modules: [mod] }))).toBe(true);
  });

  it("finale needs Level 5, all six fragments and the required build", () => {
    const finale = byNumber(6);
    const innovator = {
      xp: 7000,
      modules: allModules,
      builds: ["scout-rover", "forge-arm", "vision-rover"],
      verified: allLevels,
    };
    expect(isEpisodeUnlocked(finale, levels, progress({ ...innovator, fragments: allFragments.slice(0, 5) }))).toBe(false);
    expect(isEpisodeUnlocked(finale, levels, progress({ ...innovator, fragments: allFragments, builds: ["scout-rover", "forge-arm"] }))).toBe(false);
    expect(isEpisodeUnlocked(finale, levels, progress({ ...innovator, xp: 6999, fragments: allFragments }))).toBe(false);
    expect(isEpisodeUnlocked(finale, levels, progress({ ...innovator, fragments: allFragments }))).toBe(true);
  });
});

describe("XP reachability (skill §13)", () => {
  const withHouses = maxAttainableXp(modules, builds, xpRules, seasonActivityPlan, { includeHouses: true });
  const withoutHouses = maxAttainableXp(modules, builds, xpRules, seasonActivityPlan, { includeHouses: false });

  it("computes the season maximum", () => {
    expect(withHouses).toEqual({
      classes: 1600,
      assessments: 2400,
      clues: 3200,
      builds: 1400,
      houseChallenges: 1200,
      researchProjects: 1800,
      total: 11600,
    });
  });

  it("every level is reachable even without optional house participation", () => {
    for (const l of levels) expect(withoutHouses.total).toBeGreaterThanOrEqual(l.xpThreshold);
    expect(withoutHouses.total).toBe(10400);
  });

  it("Innovator is reachable from core learning alone (classes, assessments, clues, builds)", () => {
    const core = withoutHouses.classes + withoutHouses.assessments + withoutHouses.clues + withoutHouses.builds;
    expect(core).toBeGreaterThanOrEqual(7000);
  });
});
