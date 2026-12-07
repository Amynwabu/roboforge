-- GENERATED FILE — do not edit by hand.
-- Source: src/content/*.ts · Generator: src/db/seed-sql.ts · Regenerate: npm run db:seed:generate
begin;
insert into public.academic_domains (id, slug, name, short_name, summary) values
  ('robotics', 'robotics-engineering', 'Robotics Engineering', 'Robotics', 'Sensors and actuators, microcontrollers, robot motion, kinematics, control, ROS 2 and autonomous navigation.'),
  ('ai', 'artificial-intelligence', 'Artificial Intelligence', 'AI', 'Intelligent agents, search and reasoning, decision-making, generative AI, embodied intelligence and responsible AI.'),
  ('ml', 'machine-learning', 'Machine Learning', 'ML', 'Data preparation, classification, regression, clustering, neural networks, model evaluation, bias and generalisation.'),
  ('cv', 'computer-vision', 'Computer Vision', 'Vision', 'Image fundamentals, filtering, OpenCV, feature extraction, object detection with YOLO, tracking and robotic perception.'),
  ('programming', 'programming', 'Programming', 'Programming', 'Computational thinking, Scratch, Python and C++, algorithms, debugging, testing and robotics software development.'),
  ('research', 'research-and-innovation', 'Research and Innovation', 'Research', 'Scientific questioning, hypotheses, experimental design, analysis, prototyping, documentation and communication.');

insert into public.age_tracks (id, name, age_min, age_max, session_minutes, cohort_min, cohort_max) values
  ('junior', 'Junior Academy', 7, 12, 60, 6, 8),
  ('senior', 'Senior Academy', 13, 18, 90, 8, 12);

insert into public.seasons (id, number, title, central_system, case_id, premise, content_version) values
  ('the-forge-protocol', 1, 'The Forge Protocol', 'FORGE-01', 'FP-01', 'An experimental intelligent system has stopped functioning. Its research records are fragmented, its robotic subsystems are behaving inconsistently and its original intelligence configuration is incomplete. Learners investigate by acquiring technical knowledge, conducting experiments and building engineering solutions.', '1.0.0');

insert into public.curriculum_modules (id, number, slug, title, domain_id, provisional, summary, junior_variant, senior_variant, clue, status, content_version) values
  ('mod-01', 1, 'introduction-to-robotics', 'Introduction to Robotics', 'robotics', true, 'What robots are, how they sense, think and act, and where they work in the real world.', 'Sorting toys into robots and non-robots, then building a sense–think–act story.', 'Decomposing real robots into sensing, control and actuation subsystems.', 'FORGE-01''s laboratory log names three subsystems: sensing, control and intelligence.', 'draft', '1.0.0'),
  ('mod-02', 2, 'electronic-components', 'Electronic Components', 'robotics', true, 'Low-voltage circuits, common components and safe prototyping on a breadboard.', 'Light-up circuits with a battery pack, LED and switch.', 'Ohm''s law, current-limiting resistors and reading schematics.', 'One component on FORGE-01''s main board was fitted the wrong way round.', 'draft', '1.0.0'),
  ('mod-03', 3, 'microcontrollers', 'Microcontrollers', 'robotics', true, 'How a microcontroller reads inputs, runs code and drives outputs.', 'Block-based programs that react to a button press.', 'Pin modes, analogue reads and timing on a microcontroller in C++.', 'FORGE-01''s controller restarted at exactly the same moment every night.', 'draft', '1.0.0'),
  ('mod-04', 4, 'sensors-and-actuators', 'Sensors and Actuators', 'robotics', true, 'Measuring the world and acting on it — distance, light, motion, motors and servos.', 'A distance sensor that changes a light''s colour as you get closer.', 'Calibrating sensors, filtering noisy readings and driving servos accurately.', 'Two of FORGE-01''s sensors recorded the same event — with different readings.', 'draft', '1.0.0'),
  ('mod-05', 5, 'robot-motion-and-control', 'Robot Motion and Control', 'robotics', true, 'Movement, feedback and control loops that keep a robot on course.', 'Programming a rover to drive a shape and correct its own mistakes.', 'Kinematics, PID control and tuning a controller in simulation.', 'FORGE-01''s arm never quite reaches the target it was told to reach.', 'draft', '1.0.0'),
  ('mod-06', 6, 'programming-fundamentals', 'Programming Fundamentals', 'programming', true, 'Computational thinking, sequences and writing your first working programs.', 'Sequencing instructions in Scratch to guide a sprite through a maze.', 'First Python programs, input and output, and reading error messages.', 'FORGE-01''s start-up routine runs every step except the last one.', 'draft', '1.0.0'),
  ('mod-07', 7, 'variables-and-data-types', 'Variables and Data Types', 'programming', true, 'Storing, naming and changing information in code.', 'Keeping score in a game with variables.', 'Integers, floats, strings, booleans and type conversion in Python.', 'A stored value called target_speed contains text instead of a number.', 'draft', '1.0.0'),
  ('mod-08', 8, 'conditional-logic-and-loops', 'Conditional Logic and Loops', 'programming', true, 'Decisions and repetition — how programs respond and keep running.', 'A robot that keeps moving until it sees a wall.', 'Boolean logic, nested conditions and while/for loops.', 'A safety check exists in FORGE-01''s code, but its condition can never be true.', 'draft', '1.0.0'),
  ('mod-09', 9, 'functions-and-debugging', 'Functions and Debugging', 'programming', true, 'Organising code into functions and finding errors systematically.', 'Making custom blocks and hunting bugs in a broken program.', 'Functions, return values, unit tests and step-through debugging.', 'A function in FORGE-01''s code is called, but its name has been scrambled.', 'draft', '1.0.0'),
  ('mod-10', 10, 'introduction-to-artificial-intelligence', 'Introduction to Artificial Intelligence', 'ai', true, 'What AI is, what it isn''t, and how intelligent agents perceive and decide.', 'Is it AI? Sorting everyday tools and talking about fairness.', 'Agents, environments and goals; where AI succeeds and fails.', 'FORGE-01 was designed to make decisions — but whose goals was it following?', 'draft', '1.0.0'),
  ('mod-11', 11, 'intelligent-decision-making', 'Intelligent Decision-Making', 'ai', true, 'Rules, search and reasoning — and choosing responsibly between options.', 'Designing decision trees for a helper robot.', 'State spaces, search algorithms and evaluating decision policies.', 'FORGE-01 kept choosing the ''safest'' option — by a rule nobody wrote down.', 'draft', '1.0.0'),
  ('mod-12', 12, 'learning-from-data', 'Learning from Data', 'ml', true, 'Collecting and preparing data so a machine can learn patterns.', 'Teaching a model to tell shapes apart with labelled pictures.', 'Datasets, features, train/test splits and data quality.', 'FORGE-01''s training log lists 1,200 examples, but only 800 can be found.', 'draft', '1.0.0'),
  ('mod-13', 13, 'classification-and-prediction', 'Classification and Prediction', 'ml', true, 'Training simple models, testing them and spotting bias in the results.', 'Predicting which plant needs water from simple measurements.', 'Classifiers, confusion matrices and overfitting in Python.', 'FORGE-01''s model scored 98% on its training data — and was wrong almost everywhere else.', 'draft', '1.0.0'),
  ('mod-14', 14, 'digital-images-and-image-processing', 'Digital Images and Image Processing', 'cv', true, 'Pixels, colour spaces and filters — how machines read an image.', 'Pixel art, colour mixing and spot-the-difference filters.', 'Colour spaces, convolution filters and histograms with OpenCV.', 'One of FORGE-01''s camera frames is far too dark — was something hidden in the shadows?', 'draft', '1.0.0'),
  ('mod-15', 15, 'object-detection-and-recognition', 'Object Detection and Recognition', 'cv', true, 'Finding and labelling objects in images and video.', 'Training a camera to spot and count everyday objects.', 'Bounding boxes, confidence and running a YOLO-style detector.', 'FORGE-01 labelled an object in the dark frame with 94% confidence.', 'draft', '1.0.0'),
  ('mod-16', 16, 'scientific-investigation-and-innovation', 'Scientific Investigation and Innovation', 'research', true, 'Asking good questions, designing fair experiments and presenting findings.', 'Running a fair test and sharing results on a science poster.', 'Research methodology, analysis and a short technical report.', 'The last research entry ends with a question, not an answer.', 'draft', '1.0.0');

insert into public.module_learning_outcomes (module_id, position, outcome) values
  ('mod-01', 1, 'Describe the sense–think–act model of a robot'),
  ('mod-01', 2, 'Identify the main subsystems of a robot'),
  ('mod-01', 3, 'Give examples of robots in industry and everyday life'),
  ('mod-02', 1, 'Build a simple low-voltage circuit safely'),
  ('mod-02', 2, 'Explain the role of resistors, LEDs and switches'),
  ('mod-02', 3, 'Read a basic circuit diagram'),
  ('mod-03', 1, 'Explain inputs, processing and outputs on a microcontroller'),
  ('mod-03', 2, 'Upload and run a program on a board or simulator'),
  ('mod-03', 3, 'Use digital and analogue pins'),
  ('mod-04', 1, 'Read values from a sensor and interpret them'),
  ('mod-04', 2, 'Control a motor or servo from code'),
  ('mod-04', 3, 'Explain sensor noise and calibration'),
  ('mod-05', 1, 'Program a robot to follow a planned path'),
  ('mod-05', 2, 'Explain open-loop and closed-loop control'),
  ('mod-05', 3, 'Tune a simple feedback controller'),
  ('mod-06', 1, 'Break a problem into ordered steps'),
  ('mod-06', 2, 'Write and run a short program'),
  ('mod-06', 3, 'Predict a program''s output before running it'),
  ('mod-07', 1, 'Create and update variables'),
  ('mod-07', 2, 'Choose suitable data types'),
  ('mod-07', 3, 'Explain why type errors happen'),
  ('mod-08', 1, 'Write if/else decisions'),
  ('mod-08', 2, 'Use loops to repeat actions'),
  ('mod-08', 3, 'Trace a loop to find when it stops'),
  ('mod-09', 1, 'Write reusable functions with parameters'),
  ('mod-09', 2, 'Use a systematic debugging process'),
  ('mod-09', 3, 'Test a function with expected and edge-case inputs'),
  ('mod-10', 1, 'Explain what makes a system ''intelligent'''),
  ('mod-10', 2, 'Describe an agent''s perception, decision and action'),
  ('mod-10', 3, 'Discuss one benefit and one risk of AI'),
  ('mod-11', 1, 'Build a rule-based decision system'),
  ('mod-11', 2, 'Compare options using a simple search'),
  ('mod-11', 3, 'Identify unintended consequences of a decision rule'),
  ('mod-12', 1, 'Collect and label a small dataset'),
  ('mod-12', 2, 'Clean and organise data for training'),
  ('mod-12', 3, 'Explain how missing or biased data affects learning'),
  ('mod-13', 1, 'Train and test a simple classifier'),
  ('mod-13', 2, 'Interpret accuracy and errors'),
  ('mod-13', 3, 'Recognise overfitting'),
  ('mod-14', 1, 'Explain pixels, resolution and colour channels'),
  ('mod-14', 2, 'Apply filters to enhance an image'),
  ('mod-14', 3, 'Describe how a camera forms an image'),
  ('mod-15', 1, 'Explain the difference between classification and detection'),
  ('mod-15', 2, 'Run a pretrained detector and interpret its output'),
  ('mod-15', 3, 'Evaluate detections using confidence thresholds'),
  ('mod-16', 1, 'Write a testable research question and hypothesis'),
  ('mod-16', 2, 'Design a fair experiment'),
  ('mod-16', 3, 'Present findings with evidence');

insert into public.module_prerequisites (module_id, prerequisite_id) values
  ('mod-02', 'mod-01'),
  ('mod-03', 'mod-02'),
  ('mod-04', 'mod-03'),
  ('mod-05', 'mod-04'),
  ('mod-07', 'mod-06'),
  ('mod-08', 'mod-07'),
  ('mod-09', 'mod-08'),
  ('mod-10', 'mod-06'),
  ('mod-11', 'mod-10'),
  ('mod-11', 'mod-08'),
  ('mod-12', 'mod-10'),
  ('mod-12', 'mod-07'),
  ('mod-13', 'mod-12'),
  ('mod-14', 'mod-07'),
  ('mod-15', 'mod-14'),
  ('mod-15', 'mod-13'),
  ('mod-16', 'mod-01'),
  ('mod-16', 'mod-06');

insert into public.evidence_fragments (id, season_id, position, title, domain_id, released_by_module_id) values
  ('robot-blueprint', 'the-forge-protocol', 1, 'The Robot Blueprint', 'robotics', 'mod-05'),
  ('encrypted-code', 'the-forge-protocol', 2, 'The Encrypted Code', 'programming', 'mod-09'),
  ('intelligence-directive', 'the-forge-protocol', 3, 'The Intelligence Directive', 'ai', 'mod-11'),
  ('missing-dataset', 'the-forge-protocol', 4, 'The Missing Dataset', 'ml', 'mod-12'),
  ('hidden-image', 'the-forge-protocol', 5, 'The Hidden Image', 'cv', 'mod-15'),
  ('final-research-record', 'the-forge-protocol', 6, 'The Final Research Record', 'research', 'mod-16');

insert into public.evidence_fragment_reveals (fragment_id, reveal_text) values
  ('robot-blueprint', 'FORGE-01''s arm was rebuilt after its original design — and the control tests were never re-run.'),
  ('encrypted-code', 'Once decoded, it shows a function that silently overrides FORGE-01''s safety check.'),
  ('intelligence-directive', 'FORGE-01 was told to protect the laboratory, but never told what counted as a threat.'),
  ('missing-dataset', 'Part of the data FORGE-01 learned from was removed — leaving whole situations it had never seen.'),
  ('hidden-image', 'Enhanced and analysed, the dark frame shows what FORGE-01 was really looking at.'),
  ('final-research-record', 'The last research entry explains what FORGE-01 was built to discover.');

insert into public.progression_levels (id, number, name, xp_threshold, summary, mystery_hook, requires_instructor_verification) values
  ('explorer', 1, 'Explorer', 0, 'Discover the foundations of programming and robotics, and open your first case file.', 'A mysterious signal has been detected inside the laboratory.', false),
  ('builder', 2, 'Builder', 1000, 'Start building working systems and join a house for collaborative challenges.', 'The recovered robot appears to contain a hidden message.', false),
  ('inventor', 3, 'Inventor', 2500, 'Experiment with machine learning and computer vision, and test your designs.', 'The machine is not interpreting its environment correctly.', true),
  ('engineer', 4, 'Engineer', 4500, 'Take on integrated projects and industry-inspired missions.', 'A missing research record connects the incident to an industrial prototype.', true),
  ('innovator', 5, 'Innovator', 7000, 'Design original solutions in the Innovation Studio and work towards the finale.', 'All six evidence fragments can finally be connected.', true),
  ('researcher', 6, 'Researcher', 10000, 'Lead independent scientific investigations and present your research.', 'Restoring FORGE-01 has revealed an entirely new research question.', true);

insert into public.level_unlocks (level_id, position, label) values
  ('explorer', 1, 'Introductory academy'),
  ('explorer', 2, 'Foundational programming'),
  ('explorer', 3, 'Robotics fundamentals'),
  ('explorer', 4, 'Evidence Board'),
  ('explorer', 5, 'Initial investigation'),
  ('builder', 1, 'Robot Workshop'),
  ('builder', 2, 'House membership'),
  ('builder', 3, 'Collaborative engineering challenges'),
  ('builder', 4, 'Sensors and control projects'),
  ('inventor', 1, 'Advanced practical projects'),
  ('inventor', 2, 'Machine Learning Lab'),
  ('inventor', 3, 'Computer Vision Lab'),
  ('inventor', 4, 'Testing Arena'),
  ('engineer', 1, 'Industry Hub'),
  ('engineer', 2, 'Industry-inspired missions'),
  ('engineer', 3, 'Integrated engineering projects'),
  ('engineer', 4, 'Advanced technical challenges'),
  ('innovator', 1, 'Innovation Studio'),
  ('innovator', 2, 'Advanced capstone projects'),
  ('innovator', 3, 'Season Finale (subject to evidence requirements)'),
  ('researcher', 1, 'Advanced Research Centre'),
  ('researcher', 2, 'Independent scientific investigations'),
  ('researcher', 3, 'Research presentations'),
  ('researcher', 4, 'Next-season opportunities');

insert into public.engineering_builds (slug, position, title, focus, narrative_outcome, brief, simulation_alternative, status, content_version) values
  ('scout-rover', 1, 'Scout Rover', 'Robotics fundamentals, sensors and programming.', 'Reveals an inconsistent sensor record.', 'Build a small wheeled rover that explores a room, measures distances and logs what it finds — then compare its log with FORGE-01''s.', 'Browser-based rover simulator with the same sensor model and logging.', 'draft', '1.0.0'),
  ('forge-arm', 2, 'Forge Arm', 'Robot motion, kinematics and control.', 'Reveals a control-system discrepancy.', 'Build and program a small servo arm that reaches target positions reliably, then find where FORGE-01''s arm control went wrong.', '2D arm kinematics simulator with adjustable joints and targets.', 'draft', '1.0.0'),
  ('vision-rover', 3, 'Vision Rover', 'Computer vision and intelligent navigation.', 'Identifies objects associated with the investigation.', 'Give the rover a camera and teach it to recognise and navigate to marked objects linked to the case.', 'Simulated camera feed and arena with labelled objects.', 'draft', '1.0.0'),
  ('forge-01', 4, 'FORGE-01', 'Integrated robotics, AI and research.', 'Supports reconstruction of the intelligent prototype.', 'Integrate sensing, motion, vision and decision-making into a reconstructed FORGE-01 prototype, and document it as a research report.', 'Integrated simulation of FORGE-01 with the same subsystems and test plan.', 'draft', '1.0.0');

insert into public.build_prerequisites (build_slug, module_id) values
  ('scout-rover', 'mod-03'),
  ('scout-rover', 'mod-04'),
  ('scout-rover', 'mod-08'),
  ('forge-arm', 'mod-04'),
  ('forge-arm', 'mod-05'),
  ('forge-arm', 'mod-09'),
  ('vision-rover', 'mod-14'),
  ('vision-rover', 'mod-15'),
  ('vision-rover', 'mod-11'),
  ('forge-01', 'mod-12'),
  ('forge-01', 'mod-13'),
  ('forge-01', 'mod-15'),
  ('forge-01', 'mod-16');

insert into public.level_required_modules (level_id, module_id) values
  ('builder', 'mod-01'),
  ('builder', 'mod-06'),
  ('inventor', 'mod-04'),
  ('inventor', 'mod-09'),
  ('engineer', 'mod-05'),
  ('engineer', 'mod-12'),
  ('engineer', 'mod-14'),
  ('innovator', 'mod-11'),
  ('innovator', 'mod-13'),
  ('innovator', 'mod-15'),
  ('researcher', 'mod-16');

insert into public.level_required_builds (level_id, build_slug) values
  ('inventor', 'scout-rover'),
  ('engineer', 'forge-arm'),
  ('innovator', 'vision-rover'),
  ('researcher', 'forge-01');

insert into public.episodes (id, season_id, number, title, synopsis, learning_objective, is_finale, min_level_id, status, content_version) values
  ('the-silent-signal', 'the-forge-protocol', 1, 'The Silent Signal', 'A signal is detected inside the laboratory, and the mystery of FORGE-01 begins.', 'Introduce the sense–think–act model and how engineers investigate a fault.', false, null, 'draft', '1.0.0'),
  ('the-forgotten-prototype', 'the-forge-protocol', 2, 'The Forgotten Prototype', 'The first robotic investigation: a prototype nobody remembers building.', 'Introduce robot subsystems and how to document observations.', false, null, 'draft', '1.0.0'),
  ('the-broken-instructions', 'the-forge-protocol', 3, 'The Broken Instructions', 'FORGE-01''s code holds a fault that changes everything.', 'Reinforce systematic debugging and testing.', false, null, 'draft', '1.0.0'),
  ('the-missing-memory', 'the-forge-protocol', 4, 'The Missing Memory', 'The data FORGE-01 learned from has gaps. Someone — or something — removed it.', 'Reinforce how missing or biased data changes what a model learns.', false, null, 'draft', '1.0.0'),
  ('through-the-robots-eyes', 'the-forge-protocol', 5, 'Through the Robot''s Eyes', 'For the first time, the team sees exactly what FORGE-01 saw.', 'Reinforce object detection, confidence and misclassification.', false, null, 'draft', '1.0.0'),
  ('the-awakening-of-forge-01', 'the-forge-protocol', 6, 'The Awakening of FORGE-01', 'Every fragment connects. Can FORGE-01 be restored?', 'Integrate robotics, programming, AI, ML, vision and research to explain a complex system failure.', true, 'innovator', 'draft', '1.0.0');

insert into public.episode_required_modules (episode_id, module_id) values
  ('the-broken-instructions', 'mod-09'),
  ('the-missing-memory', 'mod-12'),
  ('through-the-robots-eyes', 'mod-15');

insert into public.episode_required_fragments (episode_id, fragment_id) values
  ('the-awakening-of-forge-01', 'robot-blueprint'),
  ('the-awakening-of-forge-01', 'encrypted-code'),
  ('the-awakening-of-forge-01', 'intelligence-directive'),
  ('the-awakening-of-forge-01', 'missing-dataset'),
  ('the-awakening-of-forge-01', 'hidden-image'),
  ('the-awakening-of-forge-01', 'final-research-record');

insert into public.episode_required_builds (episode_id, build_slug) values
  ('the-awakening-of-forge-01', 'vision-rover');

insert into public.houses (slug, name, strengths, monogram) values
  ('atlas', 'House Atlas', 'Engineering and resilience', 'A'),
  ('nexus', 'House Nexus', 'Intelligence and connection', 'N'),
  ('optix', 'House Optix', 'Perception and discovery', 'O'),
  ('nova', 'House Nova', 'Creativity and innovation', 'V');

insert into public.xp_rule_sets (version, is_active) values
  ('1.0.0', true);

insert into public.xp_rule_awards (rule_version, event_type, amount, label) values
  ('1.0.0', 'class_completed', 100, 'Complete a class'),
  ('1.0.0', 'competency_assessment_passed', 150, 'Pass a competency assessment'),
  ('1.0.0', 'mystery_clue_discovered', 200, 'Discover a mystery clue'),
  ('1.0.0', 'robot_build_completed', 350, 'Complete a robot build'),
  ('1.0.0', 'house_challenge_completed', 400, 'Complete a house challenge'),
  ('1.0.0', 'research_project_completed', 600, 'Complete a research or innovation project');

commit;
