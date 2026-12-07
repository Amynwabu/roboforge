import type { Domain, Track } from "@/domain/schemas";

export const domains: Domain[] = [
  {
    id: "robotics",
    slug: "robotics-engineering",
    name: "Robotics Engineering",
    shortName: "Robotics",
    summary:
      "Sensors and actuators, microcontrollers, robot motion, kinematics, control, ROS 2 and autonomous navigation.",
    topics: [
      "Robotics fundamentals",
      "Sensors and actuators",
      "Microcontrollers",
      "Low-voltage educational electronics",
      "Robot motion and kinematics",
      "Control systems",
      "Robot simulation",
      "ROS 2 and robot navigation",
      "Mapping and localisation",
      "Human–robot interaction",
    ],
  },
  {
    id: "ai",
    slug: "artificial-intelligence",
    name: "Artificial Intelligence",
    shortName: "AI",
    summary:
      "Intelligent agents, search and reasoning, decision-making, generative AI, embodied intelligence and responsible AI.",
    topics: [
      "AI fundamentals",
      "Intelligent agents",
      "Search and reasoning",
      "Decision-making systems",
      "Generative AI and large language models",
      "Vision-language models",
      "Embodied intelligence",
      "Responsible AI, safety and ethics",
    ],
  },
  {
    id: "ml",
    slug: "machine-learning",
    name: "Machine Learning",
    shortName: "ML",
    summary:
      "Data preparation, classification, regression, clustering, neural networks, model evaluation, bias and generalisation.",
    topics: [
      "Data collection and preparation",
      "Pattern recognition",
      "Supervised and unsupervised learning",
      "Regression, classification and clustering",
      "Neural networks and deep learning",
      "Reinforcement learning",
      "Model evaluation",
      "Bias and generalisation",
    ],
  },
  {
    id: "cv",
    slug: "computer-vision",
    name: "Computer Vision",
    shortName: "Vision",
    summary:
      "Image fundamentals, filtering, OpenCV, feature extraction, object detection with YOLO, tracking and robotic perception.",
    topics: [
      "Digital image fundamentals",
      "Pixels, resolution and colour spaces",
      "Image filtering and enhancement",
      "OpenCV",
      "Feature extraction",
      "Object detection and YOLO",
      "Segmentation and tracking",
      "Depth perception and 3D vision",
      "Robotic perception and industrial inspection",
    ],
  },
  {
    id: "programming",
    slug: "programming",
    name: "Programming",
    shortName: "Programming",
    summary:
      "Computational thinking, Scratch, Python and C++, algorithms, debugging, testing and robotics software development.",
    topics: [
      "Computational thinking",
      "Visual programming and Scratch",
      "Python and C++",
      "Variables, conditions, loops and functions",
      "Object-oriented programming",
      "Algorithms and data structures",
      "Debugging and software testing",
      "Version control",
    ],
  },
  {
    id: "research",
    slug: "research-and-innovation",
    name: "Research and Innovation",
    shortName: "Research",
    summary:
      "Scientific questioning, hypotheses, experimental design, analysis, prototyping, documentation and communication.",
    topics: [
      "Problem identification",
      "Scientific questioning",
      "Hypothesis formulation",
      "Experimental design",
      "Analysis and interpretation",
      "Prototype development",
      "Engineering documentation",
      "Scientific communication",
      "Responsible product design",
    ],
  },
];

export const tracks: Track[] = [
  {
    id: "junior",
    slug: "junior",
    name: "Junior Academy",
    ageMin: 7,
    ageMax: 12,
    sessionMinutes: 60,
    cohortMin: 6,
    cohortMax: 8,
    approach:
      "Visual, hands-on and guided — building confidence through demonstration, experiment and guided invention.",
    provides: [
      "Visual learning",
      "Interactive demonstrations",
      "Guided programming",
      "Introductory robotics",
      "Simplified scientific explanations",
      "Age-appropriate experiments",
      "Short practical challenges",
      "Guided invention activities",
    ],
  },
  {
    id: "senior",
    slug: "senior",
    name: "Senior Academy",
    ageMin: 13,
    ageMax: 18,
    sessionMinutes: 90,
    cohortMin: 8,
    cohortMax: 12,
    approach:
      "Rigorous, applied and research-led — engineering real systems and carrying out original investigations.",
    provides: [
      "Python and C++ programming",
      "Applied mathematics",
      "Robotics engineering",
      "Artificial intelligence",
      "Machine learning",
      "Computer vision",
      "System integration",
      "Technical documentation",
      "Structured scientific research",
      "Independent innovation projects",
    ],
  },
];

/** Standard weekly learning cycle shown on public pages (skill §8 section 6). */
export const learningCycle = [
  { order: 1, title: "Mission briefing", description: "A short story-led briefing sets the week's engineering question." },
  { order: 2, title: "Live teaching", description: "An instructor teaches the technical concept to a small cohort." },
  { order: 3, title: "Practical laboratory", description: "Guided hands-on work — on hardware or in a simulation." },
  { order: 4, title: "Engineering project", description: "Learners apply the idea to an independent or team challenge." },
  { order: 5, title: "Assessment", description: "Learners show what they can do; instructors give feedback." },
  { order: 6, title: "Evidence discovery", description: "Verified learning releases new evidence for the investigation." },
];

/** Proposed 36-week teaching year (skill §10). Configurable. */
export const terms = [
  { number: 1, title: "Discover and Build", weeks: 12 },
  { number: 2, title: "Intelligence and Perception", weeks: 12 },
  { number: 3, title: "Research and Innovate", weeks: 12 },
];
