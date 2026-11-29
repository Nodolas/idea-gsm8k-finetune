/**
 * The contract between the course frame and each step's module (AC12.5.14–AC12.5.16).
 *
 * Every step has one module, `web/src/components/course/steps/cNN.tsx`, whose default export is a
 * `StepModule`. The frame renders `Animation` in the "See it" panel and, for lab steps, calls
 * `guessReveal` under "Your guess" once the lesson is finished (on the Course page and the Lab page).
 */
import type { ComponentType } from "react";

import type { CourseStep, LabLesson, LabVariantResult, Status } from "@/lib/api";

export interface StepAnimProps {
  /** The step as `GET /course/{step}` answers it: runs (accuracy, interval, minutes, state),
   * architectures (c02–c06), memory (c19), comparison (c24), lesson ref (lab steps). */
  step: CourseStep;
  /** For lab steps: `GET /lab/{lesson}` (status with the current variant, every variant's metrics
   * lines and summary), refreshed every 2 s while it runs; null for other steps or while loading. */
  lab: LabLesson | null;
  /** True while one of the step's course runs is queued or running, or its lab lesson runs. */
  live: boolean;
  /** The service status for gpu steps (which run holds the GPU, its scoring progress); else null. */
  status?: Status | null;
}

/** What the run's results say about a lab lesson's guess. */
export interface GuessReveal {
  /** One of the lesson's `guess_options`, exactly as written there. */
  right: string;
  /** Why, in two to four plain sentences, quoting the run's own numbers. */
  why: string;
}

export interface StepModule {
  Animation: ComponentType<StepAnimProps>;
  /** Lab steps only: null until every variant has a summary. */
  guessReveal?: (results: LabVariantResult[], options: string[]) => GuessReveal | null;
}
