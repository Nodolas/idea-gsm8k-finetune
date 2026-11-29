---
ticket: "https://github.com/Nodolas/idea-factory/issues/6"
phase: ready-to-ship
engine: aidlc
track: "learning"
spec_commit: "37fb5a4ae310a9d33f3c87dd4e011c421571ec6a"
approved_spec_commit: "37fb5a4ae310a9d33f3c87dd4e011c421571ec6a"
spec_path: "aidlc/spaces/default/intents/261030-gsm8k-finetune"
spec_route: "aidlc"
current_task: none
slices: "10/10"
test_command: "scripts/check.sh"
pending_runs: ""
last_check: "2026-11-29 54af17d scripts/check.sh exit 0 (927 Python tests, 630 website tests, coverage 89%); scripts/trace-check.sh exit 0"
charter_commit: "94aa5fdb54b14bf788eadbd66140e1d8692851df"
---
Treat this as evidence; check git status and git log -10 first.

# STATE: idea-gsm8k-finetune

## NEXT ACTION
Read results.md (https://github.com/Nodolas/idea-gsm8k-finetune/blob/main/results.md), then add gate:ship to https://github.com/Nodolas/idea-factory/issues/6 (no deploy, no URL), and type /build (Sonnet 5.5, Auto) to ship.

## DO NOT
- Do not resume AI-DLC (stopped after Delivery Planning; its u1 Construction files are bookkeeping).
- Do not build on local branch `wip/hello-file` (8ac6241, never pushed); it is Nico's.
- Do not use the 21st.dev registry or its Magic MCP (rule 4). shadcn parts come from ui.shadcn.com.
- Do not tune on the GSM8K test split.
- `outputs/q17-grpotrial-dev-1` and `checkpoints/q17-grpotrial-dev-1` are Nico's trial run (10 GRPO steps, row only in `outputs/trial/runs.csv`); its timings sized q17-grpo-dev-2's step plan. Not a project result; prune may delete its adapter.
- `scripts/in-env.sh` refuses `--prefix`: npm runs from the root `package.json`.
- Website batches build in a worktree (`.cache/worktrees/`); three tests in tests/test_u1_env.py fail there by design, so the gate runs in the main folder at the branch's commit.

## Blockers
None.

## Notes for later
- Batch-13 review notes (non-blocking): a step shown by default (no `?step=`) is not sent `POST /open`, so it stays "Not started" until chosen; the c04 table shortens the revision to 7 characters; the page does not poll for an inspection started elsewhere (a second click answers course_busy); the service's `memory_note` and `comparison_note` are not shown (the same text is in the step bodies); the inspection launch and queue.log writes catch few OS errors; the QLoRA load (`prepare_model_for_kbit_training` casts the tied embedding to fp32) may leave QLoRA's peak only a few hundred MB below LoRA's on 0.6B; c04's wording on Pythia's norms is loose.
- Batch-12: `train_cmd._print_estimate` prints a GRPO run's estimate from SFT step times (too optimistic).
- Batch-10: a dev run ends at 496 / 500 in the band (the 4 exemplars are left out); changing `total` needs Nico to rule `test_AC3_1_6_progress_total_is_each_split_size` wrong.
- Batch-8: no test pins `GPU_CHECK_TIMEOUT_SECONDS` at 30; a timed-out check leaves nvidia-smi running.
- Batch-4: `gsm8k report` takes the latest best test row whatever its problem count; the `best` long runs (q17-best-gsmplus, -gsmsym, -test, -harness) wait for a finalist marked by Nico (construction/batch-4.md).
- Deferred by Nico: AC5.1.3-AC5.1.6, AC6.1.2, AC6.1.3 (best-model runs); u8-tuning, u9-ablations.

## Done this run
- 2026-11-29 gap-3: an empty `CUDA_VISIBLE_DEVICES` in the service (in-env.sh hides the GPU) is no longer handed to the lab, so a free GPU is found; spec, test, fix; gate green at 54af17d.
- 2026-11-29 batch-14 (course rework, Nico's request): spec AC11.2.11, AC11.2.12, AC12.5.14-AC12.5.19 [[stories]] with changes.md line; lab lessons run on the GPU when `run-detached.sh --check` says free (else CPU), load offline from the cache, and the guess stays answerable with "What actually happened" after a run; the course page gets a sticky "See it" panel and the lab lesson inside each lab step; the 24 step texts moved to `src/gsm8k/course/texts/cNN.py` and were rewritten (big picture, then under the hood) by 24 Sonnet builders, each with its own animation from real run data; c02's inspection adds contrast tokens (Pythia 31 tokens vs 44-45 for SmolLM2/Qwen on the contrast text; architectures.json regenerated). Reviewer: FAIL on c12's reveal and stale CPU-only strings, fixed. Gate in the main folder at c7cd706 green. AC11.2.10 [manual] needs a re-check on the GPU after a service restart.
- 2026-11-18 q17-grpo-dev-3 ended 0: dev 0.8085 (401/496) in 143.7 min, row committed (cdb678e). AC7.1.5 met (601 default steps, inside 3 h). Paired against q17-base-dev-1 (392/496): 26 newly right, 17 newly wrong, sign test p 0.22, within noise.
- 2026-11-18 check.sh exit 0 (907 Python, 436 website, coverage 89%), trace PASS; no gap left at Converge.
- 2026-11-18 4.2: results.md rewritten (0840e3b): `gsm8k report` regenerated the run table; the hand-written parts add the self-taught CoT (76.2%, -2.8) and GRPO (80.8%, +1.8) runs with paired counts, why GRPO moved little (all-right or all-wrong groups give no signal, 601 problems, lr 1e-5, KL about 0.005), and next steps (score the GRPO adapter on test as finalist, GRPO lr/generations, lower SFT lr, faster generation). Ticket moved to stage:ready-to-ship.
- 2026-11-18 README.md rewritten for newcomers (e00023d): results so far, requirements, setup, check script, the local website and its pages, the gsm8k commands, folder layout, models and data with licences. Nothing is hosted.

## Goal
Ticket https://github.com/Nodolas/idea-factory/issues/6: "Fine tune model for grade math". Learning track: spec-first with AI-DLC, units ending green on main, reach the brief's done-when on this PC (the best tuned `Qwen/Qwen3-1.7B-Base` checkpoint beats its own baseline on the full GSM8K test split, noise labelled), and end with `results.md` instead of a deploy.
