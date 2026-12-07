import type { Build, House, Level, XpRuleSet } from "@/domain/schemas";

/** Default XP rules (skill §12). Configurable and versioned. */
export const xpRules: XpRuleSet = {
  version: "1.0.0",
  awards: {
    class_completed: 100,
    competency_assessment_passed: 150,
    mystery_clue_discovered: 200,
    robot_build_completed: 350,
    house_challenge_completed: 400,
    research_project_completed: 600,
  },
  labels: {
    class_completed: "Complete a class",
    competency_assessment_passed: "Pass a competency assessment",
    mystery_clue_discovered: "Discover a mystery clue",
    robot_build_completed: "Complete a robot build",
    house_challenge_completed: "Complete a house challenge",
    research_project_completed: "Complete a research or innovation project",
  },
};

/**
 * Season activity plan used to check that every level is reachable
 * (skill §13: "calculate the maximum attainable XP").
 *
 * researchProjects is 3 (one per term) rather than fewer because house
 * participation is optional: with only two research projects, a learner who
 * opts out of houses would top out at 9,800 XP and could never reach
 * Researcher (10,000 XP). See docs/progression-xp-analysis.md.
 */
export const seasonActivityPlan = {
  houseChallenges: 3,
  researchProjects: 3,
};

/**
 * Six competency-based levels (skill §13). Non-XP requirements are a
 * PROPOSED baseline for academic review.
 */
export const levels: Level[] = [
  {
    id: "explorer", number: 1, name: "Explorer", xpThreshold: 0,
    summary: "Discover the foundations of programming and robotics, and open your first case file.",
    unlocks: ["Introductory academy", "Foundational programming", "Robotics fundamentals", "Evidence Board", "Initial investigation"],
    mysteryHook: "A mysterious signal has been detected inside the laboratory.",
    requirements: { modules: [], builds: [], instructorVerification: false },
  },
  {
    id: "builder", number: 2, name: "Builder", xpThreshold: 1000,
    summary: "Start building working systems and join a house for collaborative challenges.",
    unlocks: ["Robot Workshop", "House membership", "Collaborative engineering challenges", "Sensors and control projects"],
    mysteryHook: "The recovered robot appears to contain a hidden message.",
    requirements: { modules: ["mod-01", "mod-06"], builds: [], instructorVerification: false },
  },
  {
    id: "inventor", number: 3, name: "Inventor", xpThreshold: 2500,
    summary: "Experiment with machine learning and computer vision, and test your designs.",
    unlocks: ["Advanced practical projects", "Machine Learning Lab", "Computer Vision Lab", "Testing Arena"],
    mysteryHook: "The machine is not interpreting its environment correctly.",
    requirements: { modules: ["mod-04", "mod-09"], builds: ["scout-rover"], instructorVerification: true },
  },
  {
    id: "engineer", number: 4, name: "Engineer", xpThreshold: 4500,
    summary: "Take on integrated projects and industry-inspired missions.",
    unlocks: ["Industry Hub", "Industry-inspired missions", "Integrated engineering projects", "Advanced technical challenges"],
    mysteryHook: "A missing research record connects the incident to an industrial prototype.",
    requirements: { modules: ["mod-05", "mod-12", "mod-14"], builds: ["forge-arm"], instructorVerification: true },
  },
  {
    id: "innovator", number: 5, name: "Innovator", xpThreshold: 7000,
    summary: "Design original solutions in the Innovation Studio and work towards the finale.",
    unlocks: ["Innovation Studio", "Advanced capstone projects", "Season Finale (subject to evidence requirements)"],
    mysteryHook: "All six evidence fragments can finally be connected.",
    requirements: { modules: ["mod-11", "mod-13", "mod-15"], builds: ["vision-rover"], instructorVerification: true },
  },
  {
    id: "researcher", number: 6, name: "Researcher", xpThreshold: 10000,
    summary: "Lead independent scientific investigations and present your research.",
    unlocks: ["Advanced Research Centre", "Independent scientific investigations", "Research presentations", "Next-season opportunities"],
    mysteryHook: "Restoring FORGE-01 has revealed an entirely new research question.",
    requirements: { modules: ["mod-16"], builds: ["forge-01"], instructorVerification: true },
  },
];

const V = "1.0.0";

/** Flagship builds (skill §18). Equipment lists are proposals pending kit selection. */
export const builds: Build[] = [
  {
    slug: "scout-rover", order: 1, title: "Scout Rover", status: "draft", version: V,
    focus: "Robotics fundamentals, sensors and programming.",
    domains: ["robotics", "programming"],
    narrativeOutcome: "Reveals an inconsistent sensor record.",
    brief: "Build a small wheeled rover that explores a room, measures distances and logs what it finds — then compare its log with FORGE-01's.",
    learningObjectives: ["Assemble a low-voltage rover safely", "Read distance sensors and log the data", "Program obstacle avoidance"],
    prerequisites: ["mod-03", "mod-04", "mod-08"],
    equipment: ["Educational rover chassis with two DC motors", "Microcontroller board", "Ultrasonic or time-of-flight distance sensor", "Battery pack (low voltage)"],
    simulationAlternative: "Browser-based rover simulator with the same sensor model and logging.",
    safety: ["Low-voltage batteries only", "Adult supervision for Junior learners", "Keep fingers clear of wheels while powered"],
    milestones: ["Assemble and power the chassis", "Read and log sensor values", "Drive and avoid obstacles", "Compare logs and report the inconsistency"],
  },
  {
    slug: "forge-arm", order: 2, title: "Forge Arm", status: "draft", version: V,
    focus: "Robot motion, kinematics and control.",
    domains: ["robotics", "programming"],
    narrativeOutcome: "Reveals a control-system discrepancy.",
    brief: "Build and program a small servo arm that reaches target positions reliably, then find where FORGE-01's arm control went wrong.",
    learningObjectives: ["Control servo joints precisely", "Relate joint angles to arm position", "Tune motion for accuracy and repeatability"],
    prerequisites: ["mod-04", "mod-05", "mod-09"],
    equipment: ["Desktop servo arm kit (3–4 joints)", "Microcontroller board", "Servo driver or shield", "Low-voltage power supply"],
    simulationAlternative: "2D arm kinematics simulator with adjustable joints and targets.",
    safety: ["Low-voltage power only", "Secure the arm base before powering", "Supervised use for Junior learners"],
    milestones: ["Assemble and calibrate joints", "Move to named positions", "Reach targets from coordinates", "Test repeatability and report the discrepancy"],
  },
  {
    slug: "vision-rover", order: 3, title: "Vision Rover", status: "draft", version: V,
    focus: "Computer vision and intelligent navigation.",
    domains: ["cv", "robotics", "ai"],
    narrativeOutcome: "Identifies objects associated with the investigation.",
    brief: "Give the rover a camera and teach it to recognise and navigate to marked objects linked to the case.",
    learningObjectives: ["Capture and process camera images", "Detect and label target objects", "Use detections to make navigation decisions"],
    prerequisites: ["mod-14", "mod-15", "mod-11"],
    equipment: ["Scout Rover (from Build 1)", "Camera module", "Printed object markers"],
    simulationAlternative: "Simulated camera feed and arena with labelled objects.",
    safety: ["Low-voltage power only", "Clear, supervised test area", "No photographs of people without consent"],
    milestones: ["Mount and test the camera", "Process images and detect targets", "Navigate to a detected object", "Identify the investigation objects and report"],
  },
  {
    slug: "forge-01", order: 4, title: "FORGE-01", status: "draft", version: V,
    focus: "Integrated robotics, AI and research.",
    domains: ["robotics", "ai", "ml", "cv", "programming", "research"],
    narrativeOutcome: "Supports reconstruction of the intelligent prototype.",
    brief: "Integrate sensing, motion, vision and decision-making into a reconstructed FORGE-01 prototype, and document it as a research report.",
    learningObjectives: ["Integrate subsystems into one working system", "Evaluate the system against a test plan", "Communicate design decisions in a technical report"],
    prerequisites: ["mod-12", "mod-13", "mod-15", "mod-16"],
    equipment: ["Components from Builds 1–3", "Additional sensors as specified in the brief"],
    simulationAlternative: "Integrated simulation of FORGE-01 with the same subsystems and test plan.",
    safety: ["Low-voltage power only", "Instructor sign-off before integrated testing", "Supervised test area"],
    milestones: ["Design the integrated system", "Integrate and test each subsystem", "Run the full test plan", "Present the research report"],
  },
];

export function getBuild(slug: string): Build | undefined {
  return builds.find((b) => b.slug === slug);
}

/** Houses unlock at Level 2; participation is optional (skill §19). */
export const houses: House[] = [
  { slug: "atlas", name: "House Atlas", strengths: "Engineering and resilience", monogram: "A" },
  { slug: "nexus", name: "House Nexus", strengths: "Intelligence and connection", monogram: "N" },
  { slug: "optix", name: "House Optix", strengths: "Perception and discovery", monogram: "O" },
  { slug: "nova", name: "House Nova", strengths: "Creativity and innovation", monogram: "V" },
];
