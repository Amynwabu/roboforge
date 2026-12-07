import type { CurriculumModule } from "@/domain/schemas";

const V = "1.0.0";

/**
 * The 16 provisional core modules (skill §11).
 *
 * Module titles are PROVISIONAL: the skill requires them to be verified
 * against the NuelsLab competitor analysis before being finalised. Until then
 * every module carries `provisional: true` and `status: "draft"`, and the
 * public site labels them as provisional.
 */
export const modules: CurriculumModule[] = [
  {
    id: "mod-01", number: 1, slug: "introduction-to-robotics", title: "Introduction to Robotics",
    domain: "robotics", provisional: true, status: "draft", version: V,
    summary: "What robots are, how they sense, think and act, and where they work in the real world.",
    learningOutcomes: ["Describe the sense–think–act model of a robot", "Identify the main subsystems of a robot", "Give examples of robots in industry and everyday life"],
    variants: { junior: "Sorting toys into robots and non-robots, then building a sense–think–act story.", senior: "Decomposing real robots into sensing, control and actuation subsystems." },
    prerequisites: [],
    clue: "FORGE-01's laboratory log names three subsystems: sensing, control and intelligence.",
  },
  {
    id: "mod-02", number: 2, slug: "electronic-components", title: "Electronic Components",
    domain: "robotics", provisional: true, status: "draft", version: V,
    summary: "Low-voltage circuits, common components and safe prototyping on a breadboard.",
    learningOutcomes: ["Build a simple low-voltage circuit safely", "Explain the role of resistors, LEDs and switches", "Read a basic circuit diagram"],
    variants: { junior: "Light-up circuits with a battery pack, LED and switch.", senior: "Ohm's law, current-limiting resistors and reading schematics." },
    prerequisites: ["mod-01"],
    clue: "One component on FORGE-01's main board was fitted the wrong way round.",
  },
  {
    id: "mod-03", number: 3, slug: "microcontrollers", title: "Microcontrollers",
    domain: "robotics", provisional: true, status: "draft", version: V,
    summary: "How a microcontroller reads inputs, runs code and drives outputs.",
    learningOutcomes: ["Explain inputs, processing and outputs on a microcontroller", "Upload and run a program on a board or simulator", "Use digital and analogue pins"],
    variants: { junior: "Block-based programs that react to a button press.", senior: "Pin modes, analogue reads and timing on a microcontroller in C++." },
    prerequisites: ["mod-02"],
    clue: "FORGE-01's controller restarted at exactly the same moment every night.",
  },
  {
    id: "mod-04", number: 4, slug: "sensors-and-actuators", title: "Sensors and Actuators",
    domain: "robotics", provisional: true, status: "draft", version: V,
    summary: "Measuring the world and acting on it — distance, light, motion, motors and servos.",
    learningOutcomes: ["Read values from a sensor and interpret them", "Control a motor or servo from code", "Explain sensor noise and calibration"],
    variants: { junior: "A distance sensor that changes a light's colour as you get closer.", senior: "Calibrating sensors, filtering noisy readings and driving servos accurately." },
    prerequisites: ["mod-03"],
    clue: "Two of FORGE-01's sensors recorded the same event — with different readings.",
  },
  {
    id: "mod-05", number: 5, slug: "robot-motion-and-control", title: "Robot Motion and Control",
    domain: "robotics", provisional: true, status: "draft", version: V,
    summary: "Movement, feedback and control loops that keep a robot on course.",
    learningOutcomes: ["Program a robot to follow a planned path", "Explain open-loop and closed-loop control", "Tune a simple feedback controller"],
    variants: { junior: "Programming a rover to drive a shape and correct its own mistakes.", senior: "Kinematics, PID control and tuning a controller in simulation." },
    prerequisites: ["mod-04"],
    clue: "FORGE-01's arm never quite reaches the target it was told to reach.",
    recoversFragment: "robot-blueprint",
  },
  {
    id: "mod-06", number: 6, slug: "programming-fundamentals", title: "Programming Fundamentals",
    domain: "programming", provisional: true, status: "draft", version: V,
    summary: "Computational thinking, sequences and writing your first working programs.",
    learningOutcomes: ["Break a problem into ordered steps", "Write and run a short program", "Predict a program's output before running it"],
    variants: { junior: "Sequencing instructions in Scratch to guide a sprite through a maze.", senior: "First Python programs, input and output, and reading error messages." },
    prerequisites: [],
    clue: "FORGE-01's start-up routine runs every step except the last one.",
  },
  {
    id: "mod-07", number: 7, slug: "variables-and-data-types", title: "Variables and Data Types",
    domain: "programming", provisional: true, status: "draft", version: V,
    summary: "Storing, naming and changing information in code.",
    learningOutcomes: ["Create and update variables", "Choose suitable data types", "Explain why type errors happen"],
    variants: { junior: "Keeping score in a game with variables.", senior: "Integers, floats, strings, booleans and type conversion in Python." },
    prerequisites: ["mod-06"],
    clue: "A stored value called target_speed contains text instead of a number.",
  },
  {
    id: "mod-08", number: 8, slug: "conditional-logic-and-loops", title: "Conditional Logic and Loops",
    domain: "programming", provisional: true, status: "draft", version: V,
    summary: "Decisions and repetition — how programs respond and keep running.",
    learningOutcomes: ["Write if/else decisions", "Use loops to repeat actions", "Trace a loop to find when it stops"],
    variants: { junior: "A robot that keeps moving until it sees a wall.", senior: "Boolean logic, nested conditions and while/for loops." },
    prerequisites: ["mod-07"],
    clue: "A safety check exists in FORGE-01's code, but its condition can never be true.",
  },
  {
    id: "mod-09", number: 9, slug: "functions-and-debugging", title: "Functions and Debugging",
    domain: "programming", provisional: true, status: "draft", version: V,
    summary: "Organising code into functions and finding errors systematically.",
    learningOutcomes: ["Write reusable functions with parameters", "Use a systematic debugging process", "Test a function with expected and edge-case inputs"],
    variants: { junior: "Making custom blocks and hunting bugs in a broken program.", senior: "Functions, return values, unit tests and step-through debugging." },
    prerequisites: ["mod-08"],
    clue: "A function in FORGE-01's code is called, but its name has been scrambled.",
    recoversFragment: "encrypted-code",
  },
  {
    id: "mod-10", number: 10, slug: "introduction-to-artificial-intelligence", title: "Introduction to Artificial Intelligence",
    domain: "ai", provisional: true, status: "draft", version: V,
    summary: "What AI is, what it isn't, and how intelligent agents perceive and decide.",
    learningOutcomes: ["Explain what makes a system 'intelligent'", "Describe an agent's perception, decision and action", "Discuss one benefit and one risk of AI"],
    variants: { junior: "Is it AI? Sorting everyday tools and talking about fairness.", senior: "Agents, environments and goals; where AI succeeds and fails." },
    prerequisites: ["mod-06"],
    clue: "FORGE-01 was designed to make decisions — but whose goals was it following?",
  },
  {
    id: "mod-11", number: 11, slug: "intelligent-decision-making", title: "Intelligent Decision-Making",
    domain: "ai", provisional: true, status: "draft", version: V,
    summary: "Rules, search and reasoning — and choosing responsibly between options.",
    learningOutcomes: ["Build a rule-based decision system", "Compare options using a simple search", "Identify unintended consequences of a decision rule"],
    variants: { junior: "Designing decision trees for a helper robot.", senior: "State spaces, search algorithms and evaluating decision policies." },
    prerequisites: ["mod-10", "mod-08"],
    clue: "FORGE-01 kept choosing the 'safest' option — by a rule nobody wrote down.",
    recoversFragment: "intelligence-directive",
  },
  {
    id: "mod-12", number: 12, slug: "learning-from-data", title: "Learning from Data",
    domain: "ml", provisional: true, status: "draft", version: V,
    summary: "Collecting and preparing data so a machine can learn patterns.",
    learningOutcomes: ["Collect and label a small dataset", "Clean and organise data for training", "Explain how missing or biased data affects learning"],
    variants: { junior: "Teaching a model to tell shapes apart with labelled pictures.", senior: "Datasets, features, train/test splits and data quality." },
    prerequisites: ["mod-10", "mod-07"],
    clue: "FORGE-01's training log lists 1,200 examples, but only 800 can be found.",
    recoversFragment: "missing-dataset",
  },
  {
    id: "mod-13", number: 13, slug: "classification-and-prediction", title: "Classification and Prediction",
    domain: "ml", provisional: true, status: "draft", version: V,
    summary: "Training simple models, testing them and spotting bias in the results.",
    learningOutcomes: ["Train and test a simple classifier", "Interpret accuracy and errors", "Recognise overfitting"],
    variants: { junior: "Predicting which plant needs water from simple measurements.", senior: "Classifiers, confusion matrices and overfitting in Python." },
    prerequisites: ["mod-12"],
    clue: "FORGE-01's model scored 98% on its training data — and was wrong almost everywhere else.",
  },
  {
    id: "mod-14", number: 14, slug: "digital-images-and-image-processing", title: "Digital Images and Image Processing",
    domain: "cv", provisional: true, status: "draft", version: V,
    summary: "Pixels, colour spaces and filters — how machines read an image.",
    learningOutcomes: ["Explain pixels, resolution and colour channels", "Apply filters to enhance an image", "Describe how a camera forms an image"],
    variants: { junior: "Pixel art, colour mixing and spot-the-difference filters.", senior: "Colour spaces, convolution filters and histograms with OpenCV." },
    prerequisites: ["mod-07"],
    clue: "One of FORGE-01's camera frames is far too dark — was something hidden in the shadows?",
  },
  {
    id: "mod-15", number: 15, slug: "object-detection-and-recognition", title: "Object Detection and Recognition",
    domain: "cv", provisional: true, status: "draft", version: V,
    summary: "Finding and labelling objects in images and video.",
    learningOutcomes: ["Explain the difference between classification and detection", "Run a pretrained detector and interpret its output", "Evaluate detections using confidence thresholds"],
    variants: { junior: "Training a camera to spot and count everyday objects.", senior: "Bounding boxes, confidence and running a YOLO-style detector." },
    prerequisites: ["mod-14", "mod-13"],
    clue: "FORGE-01 labelled an object in the dark frame with 94% confidence.",
    recoversFragment: "hidden-image",
  },
  {
    id: "mod-16", number: 16, slug: "scientific-investigation-and-innovation", title: "Scientific Investigation and Innovation",
    domain: "research", provisional: true, status: "draft", version: V,
    summary: "Asking good questions, designing fair experiments and presenting findings.",
    learningOutcomes: ["Write a testable research question and hypothesis", "Design a fair experiment", "Present findings with evidence"],
    variants: { junior: "Running a fair test and sharing results on a science poster.", senior: "Research methodology, analysis and a short technical report." },
    prerequisites: ["mod-01", "mod-06"],
    clue: "The last research entry ends with a question, not an answer.",
    recoversFragment: "final-research-record",
  },
];

export function getModule(idOrSlug: string): CurriculumModule | undefined {
  return modules.find((m) => m.id === idOrSlug || m.slug === idOrSlug);
}
