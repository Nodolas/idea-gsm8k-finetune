# batch-14 step builders: the shared brief

You rework ONE course step (`cNN`) of the learning course, in the git worktree
`/home/nodolas/Projects/idea-gsm8k-finetune/.cache/worktrees/batch-14` (branch `wip/batch-14`).
Run every command from that folder. 23 other builders work on the other steps at the same time in the
same folder, so: touch only your own files, never run `git` except `status`/`diff`/`log`, never
install anything, and never run the whole test suite (the lead does).

## Why this rework (Nico's words, 2026-11-29, paraphrased)

The course was hard to follow and not high-level enough. Every page needs its own animation that
illustrates what the step teaches, highlights that item, goes from the high level to the lower level
(in the animation and in the text), uses the data that came out of the runs (never empty values), and
shows what is happening while a run goes. When several models are compared (tokens, designs), the
picture must show how they really differ. Make it visual, easy to follow, polished toward the aim of
the step, with graphs and animations.

## Your files (you own exactly these)

1. `src/gsm8k/course/texts/cNN.py`: the step's text (why, body, questions, own-words prompt, model
   answer). Rewrite it (see "Text" below). Keep the `STEP = step(...)` / `STEP = lab(...)` shape, the
   number, part, title and kind exactly as they are.
2. `web/src/components/course/steps/cNN.tsx`: the step's module, now a placeholder. Default export a
   `StepModule` (`web/src/components/course/anim/types.ts`): `Animation`, and for lab steps (c07–c18)
   `guessReveal`.
3. `tests/web/course-step-cNN.test.tsx`: NEW tests for your module (write them first; see "Tests").

Read but never edit: `web/src/components/course/anim/kit.tsx` (AnimStage, clock, helpers, colours),
`anim/types.ts`, `steps/index.tsx`, `web/src/lib/api.ts` (data types), `web/src/test/fake-api.ts`
(`courseStep`, `courseRun`, `courseArchitectures`, `labLesson`, `labSummary`, `LAB_LESSONS`),
`tests/web/course-frame.test.tsx` (the frame's tests your module must pass),
`tests/test_u12_course_steps.py` (pins some words in some steps' texts: keep them),
`src/gsm8k/lab/lessons.py` (lab lessons: guess options, variants), `src/gsm8k/course/steps.py`
(runs and models), `results.md` (the project's real results to quote), `aidlc/spaces/default/intents/
261030-gsm8k-finetune/inception/user-stories/stories.md` section 12 (AC12.5.14–AC12.5.19 are yours).

## The animation (AC12.5.14, AC12.5.15)

- Build it with `AnimStage` from the kit: 3–5 scenes, the first "The big picture" (the idea in one
  picture, no jargon), the last ones the detail ("Under the hood", "Your numbers" …). Each scene has a
  caption that says in words what the picture shows. `facts` lists the key numbers as text.
- Draw with inline SVG (`viewBox`, `width="100%"`, `height="100%"`, `preserveAspectRatio`), animated
  from the stage's `t` (0 → 1 per scene) with `ease`, `span`, `lerp`. Use the colour tokens `C.*` and
  `SERIES` (never hard-coded greys; the site has light and dark themes). Text in SVG at least 11 px.
- The item the step teaches is the one drawn in `C.accent` (orange), with a label; everything else is
  muted. The viewer must see at a glance what to look at.
- Use the real data the props carry whenever it is there: `step.runs[]` (accuracy, interval_low/high,
  minutes, state), `step.architectures` (per model: layers, width, heads, kv_heads, weights_by_part,
  first_tokens, contrast_tokens …), `step.memory`, `step.comparison`, and for lab steps `lab`
  (`results[].lines` metrics per step: loss, dev_loss, learning_rate; `results[].summary`). Without
  data, fall back to clearly made-up example numbers and set `example` on the stage (the badge says
  "Example numbers, run the step to see yours"). Never show NaN, undefined, null, "--" or an empty
  chart.
- Live: when `live` is true (a run of this step is going) the stage shows the live badge and opens on
  the live scene (`liveScene`), which draws what is happening now from the polled data (lab: the
  running variant, step s of t, the loss curve so far growing; gpu steps: the run's state and, from
  `status?.evaluation`, how far scoring got), with the taught item highlighted. When it ends, the
  finished result shows.
- Keep it light: no external libraries beyond what `package.json` already has (React, recharts are
  there; plain SVG is preferred). No `setState` inside an effect body (the lint forbids it), no
  `Date.now()`/`Math.random()` during render (use the stage's `t`; seed any pseudo-random layout from
  a fixed number).
- Size: the panel sits in a sticky right column about 600–900 px wide (full width on phones); the
  stage height default is 360 px (pass `height` up to 460 if needed). It must read well at 360 px
  wide too.

## Lab steps only: `guessReveal(results, options)` (AC12.5.16, AC11.4.3)

Return null until every variant has a summary (`allEnded`). Then return `{ right, why }`: `right` is
EXACTLY one of `options` (the lesson's three `guess_options` as passed in; in tests they are fake
strings, so pick by position: work out from `lessons.py` which option index is right for your lesson,
and decide it from the results when the results can decide it, e.g. which learning rate had the lowest
dev loss, falling back to the expected index), `why` is 2–4 plain sentences quoting the run's own
numbers (dev losses, accuracies, steps) and saying why that happens.

## Text (AC12.5.18)

- `why`: 2–3 short sentences, plain words: why this step comes now and what you will be able to say
  after it.
- `body`: Markdown (no HTML). Start with `### The big picture` (3–6 sentences anyone can follow, an
  everyday analogy where it helps), then `### Under the hood` (the mechanism, the dials, the numbers to
  look at), then optionally `### In this project` (the project's real numbers from `results.md` or the
  step's runs, what they mean). Short paragraphs, `- ` lists where they help, `**bold**` for the one
  idea per section. Refer to the "See it" animation where it helps ("watch the orange bar …").
- Questions: 2–3, each with one right option, plausible wrong options, and an explanation; they
  check the understanding the step builds, high level first. Own-words prompt and a 2–4 sentence model
  answer.
- Keep every word or number `tests/test_u12_course_steps.py` asserts for your step, and keep AC12.1.3's
  required content (c03, c04, c06, c19). English only.

## Tests (write first, see them fail, then build)

`tests/web/course-step-cNN.test.tsx` (Vitest + Testing Library, like `tests/web/course-frame.test.tsx`;
render `STEP_MODULES["cNN"].Animation` inside `ApiProvider` + `MemoryRouter`). Every test title starts
with the AC id it checks (`AC12.5.14 …`, `AC12.5.15 …`, `AC12.5.16 …`). At least: with real data the
animation shows a number taken from that data (as text in the stage or its facts); without data it
shows the example badge; live data puts `data-live="true"` and shows the live progress in text; for lab
steps, `guessReveal` picks the right option from results that decide it and returns null before the
end. For your text, add Python tests only if you add a pinned fact worth pinning, in a NEW file
`tests/test_u12_course_text_cNN.py` named `test_AC12_5_18_...` (optional).

## Commands (from the worktree; never the main folder)

- Your web test: `scripts/in-env.sh npm run web:test -- tests/web/course-step-cNN.test.tsx`
- The frame test for your step: `scripts/in-env.sh npm run web:test -- tests/web/course-frame.test.tsx -t cNN`
- Lint your files: `scripts/in-env.sh npx eslint web/src/components/course/steps/cNN.tsx tests/web/course-step-cNN.test.tsx`
- Format: `scripts/in-env.sh npx prettier --write <your two web files>`
- Types (whole project; ignore errors in files that are not yours, others are mid-edit):
  `scripts/in-env.sh npx tsc --noEmit -p web/tsconfig.json`
- Python text: `PYTHONPATH=$PWD/src scripts/in-env.sh .venv/bin/python -m pytest -q tests/test_u12_course_steps.py`
  then `scripts/in-env.sh .venv/bin/ruff format src/gsm8k/course/texts/cNN.py` and
  `scripts/in-env.sh .venv/bin/ruff check src/gsm8k/course/texts/cNN.py`.

## Report back (short)

What the animation shows scene by scene, which real data it uses, what the reveal decides (lab), the
text's three section headings, and the exact commands you ran with their results. Say plainly if
anything failed or was left out.
