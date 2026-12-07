import type { Episode, EvidenceFragment, Season } from "@/domain/schemas";

export const seasonOne: Season = {
  id: "the-forge-protocol",
  number: 1,
  title: "The Forge Protocol",
  centralSystem: "FORGE-01",
  caseId: "FP-01",
  premise:
    "An experimental intelligent system has stopped functioning. Its research records are fragmented, its robotic subsystems are behaving inconsistently and its original intelligence configuration is incomplete. Learners investigate by acquiring technical knowledge, conducting experiments and building engineering solutions.",
  version: "1.0.0",
};

export const evidenceFragments: EvidenceFragment[] = [
  { id: "robot-blueprint", order: 1, title: "The Robot Blueprint", domain: "robotics", releasedBy: "mod-05",
    revealSummary: "FORGE-01's arm was rebuilt after its original design — and the control tests were never re-run." },
  { id: "encrypted-code", order: 2, title: "The Encrypted Code", domain: "programming", releasedBy: "mod-09",
    revealSummary: "Once decoded, it shows a function that silently overrides FORGE-01's safety check." },
  { id: "intelligence-directive", order: 3, title: "The Intelligence Directive", domain: "ai", releasedBy: "mod-11",
    revealSummary: "FORGE-01 was told to protect the laboratory, but never told what counted as a threat." },
  { id: "missing-dataset", order: 4, title: "The Missing Dataset", domain: "ml", releasedBy: "mod-12",
    revealSummary: "Part of the data FORGE-01 learned from was removed — leaving whole situations it had never seen." },
  { id: "hidden-image", order: 5, title: "The Hidden Image", domain: "cv", releasedBy: "mod-15",
    revealSummary: "Enhanced and analysed, the dark frame shows what FORGE-01 was really looking at." },
  { id: "final-research-record", order: 6, title: "The Final Research Record", domain: "research", releasedBy: "mod-16",
    revealSummary: "The last research entry explains what FORGE-01 was built to discover." },
];

const V = "1.0.0";
const S = seasonOne.id;

export const episodes: Episode[] = [
  { seasonId: S, number: 1, slug: "the-silent-signal", title: "The Silent Signal", isFinale: false, status: "draft", version: V,
    synopsis: "A signal is detected inside the laboratory, and the mystery of FORGE-01 begins.",
    learningObjective: "Introduce the sense–think–act model and how engineers investigate a fault.",
    unlock: { modules: [], fragments: [], builds: [] } },
  { seasonId: S, number: 2, slug: "the-forgotten-prototype", title: "The Forgotten Prototype", isFinale: false, status: "draft", version: V,
    synopsis: "The first robotic investigation: a prototype nobody remembers building.",
    learningObjective: "Introduce robot subsystems and how to document observations.",
    unlock: { modules: [], fragments: [], builds: [] } },
  { seasonId: S, number: 3, slug: "the-broken-instructions", title: "The Broken Instructions", isFinale: false, status: "draft", version: V,
    synopsis: "FORGE-01's code holds a fault that changes everything.",
    learningObjective: "Reinforce systematic debugging and testing.",
    unlock: { modules: ["mod-09"], fragments: [], builds: [] } },
  { seasonId: S, number: 4, slug: "the-missing-memory", title: "The Missing Memory", isFinale: false, status: "draft", version: V,
    synopsis: "The data FORGE-01 learned from has gaps. Someone — or something — removed it.",
    learningObjective: "Reinforce how missing or biased data changes what a model learns.",
    unlock: { modules: ["mod-12"], fragments: [], builds: [] } },
  { seasonId: S, number: 5, slug: "through-the-robots-eyes", title: "Through the Robot's Eyes", isFinale: false, status: "draft", version: V,
    synopsis: "For the first time, the team sees exactly what FORGE-01 saw.",
    learningObjective: "Reinforce object detection, confidence and misclassification.",
    unlock: { modules: ["mod-15"], fragments: [], builds: [] } },
  { seasonId: S, number: 6, slug: "the-awakening-of-forge-01", title: "The Awakening of FORGE-01", isFinale: true, status: "draft", version: V,
    synopsis: "Every fragment connects. Can FORGE-01 be restored?",
    learningObjective: "Integrate robotics, programming, AI, ML, vision and research to explain a complex system failure.",
    unlock: {
      modules: [],
      minLevel: "innovator",
      fragments: ["robot-blueprint", "encrypted-code", "intelligence-directive", "missing-dataset", "hidden-image", "final-research-record"],
      builds: ["vision-rover"],
    } },
];

/**
 * Seeded demonstration state for the public Evidence Board (skill §15):
 * three recovered and three locked fragments. Never used for real accounts.
 */
export const demoRecoveredFragments = ["robot-blueprint", "encrypted-code", "intelligence-directive"] as const;
