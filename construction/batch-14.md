# batch-14: course rework (u12-learning-course, u11-finetune-lab)

Branch `wip/batch-14`, built in the worktree `.cache/worktrees/batch-14` (Nico's website runs from the main tree's Vite). Spec: `inception/changes.md` line of 2026-11-29; criteria AC11.2.2, AC11.2.11, AC11.2.12, AC11.3.3, AC11.4.1, AC11.4.3, AC11.4.4, AC12.5.14–AC12.5.19 in `S/user-stories/stories.md` (`S` = `aidlc/spaces/default/intents/261030-gsm8k-finetune/inception`).

`test_command`: `scripts/check.sh` (in the worktree with `PYTHONPATH=$PWD/src`; the three `tests/test_u1_env.py` cache tests fail in a worktree by design, the gate runs in the main folder at the branch's commit).

## Parts

- Lead: lab GPU choice and offline loads (`src/gsm8k/lab_cmd.py`, `lab/runner.py`, `lab/trainer.py`, `service/lab_routes.py`), the guess (`web/src/components/lab/guess.tsx`, `lesson-view.tsx`, `run-panel.tsx`, `pages/lab.tsx`), the course frame (`web/src/pages/course.tsx`, `components/course/step-view.tsx`, `prose.tsx`, `lib/course.ts`, `components/course/lab-run.tsx`, `components/course/anim/*`, `components/course/steps/index.ts`), the step texts split into `src/gsm8k/course/texts/cNN.py` (steps.py assembles them).
- Step builders c01–c24 (one Sonnet builder each): owns `src/gsm8k/course/texts/cNN.py`, `web/src/components/course/steps/cNN.tsx`, `tests/web/course-step-cNN.test.tsx`; c02 also owns `src/gsm8k/course/inspect.py` and `tests/test_u12_course_contrast.py` (contrast tokens, AC12.5.18).
