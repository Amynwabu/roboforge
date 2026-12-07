import type {
  Build,
  CurriculumModule,
  Episode,
  EvidenceFragmentId,
  Level,
  LevelId,
  XpRuleSet,
} from "./schemas";

/**
 * A learner's verified progress. In production this is read on the server
 * from the auditable XP ledger and competency records — never from the client.
 */
export interface LearnerProgress {
  xp: number;
  completedModules: ReadonlySet<string>;
  completedBuilds: ReadonlySet<string>;
  recoveredFragments: ReadonlySet<EvidenceFragmentId>;
  /** Levels an instructor has verified the learner for. */
  instructorVerifiedLevels: ReadonlySet<LevelId>;
}

export function emptyProgress(): LearnerProgress {
  return {
    xp: 0,
    completedModules: new Set(),
    completedBuilds: new Set(),
    recoveredFragments: new Set(),
    instructorVerifiedLevels: new Set(),
  };
}

export interface LevelGap {
  level: Level;
  xpNeeded: number;
  missingModules: string[];
  missingBuilds: string[];
  needsInstructorVerification: boolean;
}

/** What is still missing for a learner to reach `level`. */
export function levelGap(level: Level, p: LearnerProgress): LevelGap {
  return {
    level,
    xpNeeded: Math.max(0, level.xpThreshold - p.xp),
    missingModules: level.requirements.modules.filter((m) => !p.completedModules.has(m)),
    missingBuilds: level.requirements.builds.filter((b) => !p.completedBuilds.has(b)),
    needsInstructorVerification:
      level.requirements.instructorVerification && !p.instructorVerifiedLevels.has(level.id),
  };
}

export function meetsLevel(level: Level, p: LearnerProgress): boolean {
  const g = levelGap(level, p);
  return (
    g.xpNeeded === 0 &&
    g.missingModules.length === 0 &&
    g.missingBuilds.length === 0 &&
    !g.needsInstructorVerification
  );
}

/**
 * Highest level reached. Levels are sequential: XP alone never skips a level
 * whose academic requirements are unmet (skill §13).
 */
export function currentLevel(levels: readonly Level[], p: LearnerProgress): Level {
  const ordered = [...levels].sort((a, b) => a.number - b.number);
  let reached = ordered[0];
  for (const level of ordered) {
    if (!meetsLevel(level, p)) break;
    reached = level;
  }
  return reached;
}

export function nextLevel(levels: readonly Level[], p: LearnerProgress): LevelGap | null {
  const ordered = [...levels].sort((a, b) => a.number - b.number);
  const cur = currentLevel(ordered, p);
  const next = ordered.find((l) => l.number === cur.number + 1);
  return next ? levelGap(next, p) : null;
}

export function hasReachedLevel(levels: readonly Level[], p: LearnerProgress, id: LevelId): boolean {
  const target = levels.find((l) => l.id === id);
  if (!target) throw new Error(`Unknown level: ${id}`);
  return currentLevel(levels, p).number >= target.number;
}

/** Whether an episode's unlock rules are satisfied (skill §16). */
export function isEpisodeUnlocked(
  episode: Episode,
  levels: readonly Level[],
  p: LearnerProgress,
): boolean {
  const u = episode.unlock;
  if (u.minLevel && !hasReachedLevel(levels, p, u.minLevel)) return false;
  if (!u.modules.every((m) => p.completedModules.has(m))) return false;
  if (!u.fragments.every((f) => p.recoveredFragments.has(f))) return false;
  if (!u.builds.every((b) => p.completedBuilds.has(b))) return false;
  return true;
}

export interface ActivityPlan {
  houseChallenges: number;
  researchProjects: number;
}

export interface XpBreakdown {
  classes: number;
  assessments: number;
  clues: number;
  builds: number;
  houseChallenges: number;
  researchProjects: number;
  total: number;
}

/**
 * Maximum XP attainable in one season without repeating any reward
 * (skill §13). Assumes one class completion, one competency assessment and
 * one supporting clue per module, and one award per build. Evidence fragments
 * are released by module clues and are not awarded XP a second time.
 */
export function maxAttainableXp(
  modules: readonly CurriculumModule[],
  builds: readonly Build[],
  rules: XpRuleSet,
  plan: ActivityPlan,
  opts: { includeHouses: boolean },
): XpBreakdown {
  const a = rules.awards;
  const classes = modules.length * a.class_completed;
  const assessments = modules.length * a.competency_assessment_passed;
  const clues = modules.length * a.mystery_clue_discovered;
  const buildXp = builds.length * a.robot_build_completed;
  const houseChallenges = opts.includeHouses ? plan.houseChallenges * a.house_challenge_completed : 0;
  const researchProjects = plan.researchProjects * a.research_project_completed;
  return {
    classes,
    assessments,
    clues,
    builds: buildXp,
    houseChallenges,
    researchProjects,
    total: classes + assessments + clues + buildXp + houseChallenges + researchProjects,
  };
}
