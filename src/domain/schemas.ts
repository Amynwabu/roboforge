import { z } from "zod";

/**
 * Canonical RoboForgeLab content schemas.
 *
 * Content (curriculum, story, progression rules) is stored as versioned data
 * and validated against these schemas so that later work packages can move it
 * into PostgreSQL without changing its shape. See docs/architecture.md.
 */

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be a lowercase kebab-case slug");

export const contentVersion = z.string().regex(/^\d+\.\d+\.\d+$/);

export const publicationStatus = z.enum([
  "draft",
  "in_review",
  "approved",
  "published",
  "archived",
]);

export const domainId = z.enum([
  "robotics",
  "ai",
  "ml",
  "cv",
  "programming",
  "research",
]);
export type DomainId = z.infer<typeof domainId>;

export const domainSchema = z.object({
  id: domainId,
  slug,
  name: z.string().min(1),
  shortName: z.string().min(1),
  summary: z.string().min(1),
  topics: z.array(z.string().min(1)).min(5),
});
export type Domain = z.infer<typeof domainSchema>;

export const trackId = z.enum(["junior", "senior"]);
export type TrackId = z.infer<typeof trackId>;

export const trackSchema = z.object({
  id: trackId,
  slug,
  name: z.string(),
  /** Initial configuration values; placement is competency-led, not age-only. */
  ageMin: z.number().int().positive(),
  ageMax: z.number().int().positive(),
  sessionMinutes: z.number().int().positive(),
  cohortMin: z.number().int().positive(),
  cohortMax: z.number().int().positive(),
  approach: z.string(),
  provides: z.array(z.string()).min(4),
});
export type Track = z.infer<typeof trackSchema>;

export const evidenceFragmentId = z.enum([
  "robot-blueprint",
  "encrypted-code",
  "intelligence-directive",
  "missing-dataset",
  "hidden-image",
  "final-research-record",
]);
export type EvidenceFragmentId = z.infer<typeof evidenceFragmentId>;

export const moduleSchema = z.object({
  id: z.string().regex(/^mod-\d{2}$/),
  number: z.number().int().min(1).max(99),
  slug,
  title: z.string().min(1),
  domain: domainId,
  /** Provisional until verified against competitor analysis (skill §11). */
  provisional: z.boolean(),
  summary: z.string().min(1),
  learningOutcomes: z.array(z.string()).min(2),
  variants: z.object({
    junior: z.string().min(1),
    senior: z.string().min(1),
  }),
  prerequisites: z.array(z.string()),
  /** One unique supporting clue per module (skill §15). */
  clue: z.string().min(1),
  /** Present when completing this module can release a major evidence fragment. */
  recoversFragment: evidenceFragmentId.optional(),
  status: publicationStatus,
  version: contentVersion,
});
export type CurriculumModule = z.infer<typeof moduleSchema>;

export const evidenceFragmentSchema = z.object({
  id: evidenceFragmentId,
  order: z.number().int().min(1).max(6),
  title: z.string(),
  domain: domainId,
  /** Module whose verified learning outcome releases this fragment. */
  releasedBy: z.string().regex(/^mod-\d{2}$/),
  revealSummary: z.string(),
});
export type EvidenceFragment = z.infer<typeof evidenceFragmentSchema>;

export const levelId = z.enum([
  "explorer",
  "builder",
  "inventor",
  "engineer",
  "innovator",
  "researcher",
]);
export type LevelId = z.infer<typeof levelId>;

export const levelSchema = z.object({
  id: levelId,
  number: z.number().int().min(1).max(6),
  name: z.string(),
  xpThreshold: z.number().int().nonnegative(),
  summary: z.string(),
  unlocks: z.array(z.string()).min(1),
  mysteryHook: z.string(),
  /** Non-XP requirements: XP alone must never bypass these (skill §13). */
  requirements: z.object({
    modules: z.array(z.string().regex(/^mod-\d{2}$/)),
    builds: z.array(slug),
    instructorVerification: z.boolean(),
  }),
});
export type Level = z.infer<typeof levelSchema>;

export const xpEventType = z.enum([
  "class_completed",
  "competency_assessment_passed",
  "mystery_clue_discovered",
  "robot_build_completed",
  "house_challenge_completed",
  "research_project_completed",
]);
export type XpEventType = z.infer<typeof xpEventType>;

export const xpRuleSetSchema = z.object({
  version: contentVersion,
  awards: z.record(xpEventType, z.number().int().positive()),
  labels: z.record(xpEventType, z.string()),
});
export type XpRuleSet = z.infer<typeof xpRuleSetSchema>;

export const unlockRequirementSchema = z.object({
  modules: z.array(z.string().regex(/^mod-\d{2}$/)).default([]),
  minLevel: levelId.optional(),
  fragments: z.array(evidenceFragmentId).default([]),
  builds: z.array(slug).default([]),
});
export type UnlockRequirement = z.infer<typeof unlockRequirementSchema>;

export const episodeSchema = z.object({
  seasonId: slug,
  number: z.number().int().min(1),
  slug,
  title: z.string(),
  synopsis: z.string(),
  learningObjective: z.string(),
  isFinale: z.boolean(),
  unlock: unlockRequirementSchema,
  status: publicationStatus,
  version: contentVersion,
});
export type Episode = z.infer<typeof episodeSchema>;

export const seasonSchema = z.object({
  id: slug,
  number: z.number().int().positive(),
  title: z.string(),
  centralSystem: z.string(),
  caseId: z.string(),
  premise: z.string(),
  version: contentVersion,
});
export type Season = z.infer<typeof seasonSchema>;

export const buildSchema = z.object({
  slug,
  order: z.number().int().min(1),
  title: z.string(),
  focus: z.string(),
  domains: z.array(domainId).min(1),
  narrativeOutcome: z.string(),
  brief: z.string(),
  learningObjectives: z.array(z.string()).min(2),
  prerequisites: z.array(z.string().regex(/^mod-\d{2}$/)),
  equipment: z.array(z.string()).min(1),
  simulationAlternative: z.string().min(1),
  safety: z.array(z.string()).min(1),
  milestones: z.array(z.string()).min(3),
  status: publicationStatus,
  version: contentVersion,
});
export type Build = z.infer<typeof buildSchema>;

export const houseSchema = z.object({
  slug,
  name: z.string(),
  strengths: z.string(),
  monogram: z.string().length(1),
});
export type House = z.infer<typeof houseSchema>;

export const learningCycleStepSchema = z.object({
  order: z.number().int().min(1),
  title: z.string(),
  description: z.string(),
});
