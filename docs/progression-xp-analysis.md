# Progression and XP reachability analysis

Skill §13 requires calculating the maximum attainable XP before implementing progression, and making sure every level can be reached without reward farming. The calculation is implemented in `maxAttainableXp()` (`src/domain/progression.ts`) and locked down by tests in `src/domain/progression.test.ts`.

## Assumptions

- One award per module for completing the class, passing its competency assessment and discovering its supporting clue.
- Evidence fragments are released by module clues and do **not** earn XP a second time.
- One award per flagship build.
- House challenges: 3 per season (one per term). House participation is optional.
- Research or innovation projects: 3 per season (one per term).

## Season maximum (default XP values)

| Source | Count | XP each | Total |
|---|---:|---:|---:|
| Classes completed | 16 | 100 | 1,600 |
| Competency assessments passed | 16 | 150 | 2,400 |
| Mystery clues discovered | 16 | 200 | 3,200 |
| Robot builds completed | 4 | 350 | 1,400 |
| House challenges | 3 | 400 | 1,200 |
| Research / innovation projects | 3 | 600 | 1,800 |
| **Total with houses** | | | **11,600** |
| **Total without houses** | | | **10,400** |

## Finding and adjustment

With **two** research projects per season, a learner who opts out of houses would top out at **9,800 XP**, below the Researcher threshold of 10,000. Optional participation would then lock the learner out of a level, which the skill forbids.

**Adjustment:** plan three research or innovation projects per season (one per term, matching Term 3 "Research and Innovate"). Researcher becomes reachable at 10,400 XP without houses. The margin is small (400 XP), so any future change to module count or XP values must re-run these tests.

Core learning alone (classes, assessments, clues and builds) gives 8,600 XP, which covers every level up to Innovator (7,000).

## Non-XP requirements (proposed, needs academic review)

| Level | XP | Required modules | Required build | Instructor verification |
|---|---:|---|---|---|
| Explorer | 0 | — | — | No |
| Builder | 1,000 | 01, 06 | — | No |
| Inventor | 2,500 | 04, 09 | Scout Rover | Yes |
| Engineer | 4,500 | 05, 12, 14 | Forge Arm | Yes |
| Innovator | 7,000 | 11, 13, 15 | Vision Rover | Yes |
| Researcher | 10,000 | 16 | FORGE-01 | Yes |

Levels are sequential: XP alone, or meeting a higher level's requirements, never skips an unmet level.

**Season Finale unlock:** Level 5 (Innovator), all six evidence fragments, and the Vision Rover build. The skill names a "required robot build" without saying which one. Vision Rover is proposed because the FORGE-01 build is the reconstruction that the finale completes.
