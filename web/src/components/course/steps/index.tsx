/**
 * The registry of step modules (AC12.5.14): one module per step, `steps/cNN.tsx`.
 * `StepAnimation` renders a step's animation; `revealFor(lessonId)` gives a lab lesson's guess reveal.
 */
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import c01 from "@/components/course/steps/c01";
import c02 from "@/components/course/steps/c02";
import c03 from "@/components/course/steps/c03";
import c04 from "@/components/course/steps/c04";
import c05 from "@/components/course/steps/c05";
import c06 from "@/components/course/steps/c06";
import c07 from "@/components/course/steps/c07";
import c08 from "@/components/course/steps/c08";
import c09 from "@/components/course/steps/c09";
import c10 from "@/components/course/steps/c10";
import c11 from "@/components/course/steps/c11";
import c12 from "@/components/course/steps/c12";
import c13 from "@/components/course/steps/c13";
import c14 from "@/components/course/steps/c14";
import c15 from "@/components/course/steps/c15";
import c16 from "@/components/course/steps/c16";
import c17 from "@/components/course/steps/c17";
import c18 from "@/components/course/steps/c18";
import c19 from "@/components/course/steps/c19";
import c20 from "@/components/course/steps/c20";
import c21 from "@/components/course/steps/c21";
import c22 from "@/components/course/steps/c22";
import c23 from "@/components/course/steps/c23";
import c24 from "@/components/course/steps/c24";

export const STEP_MODULES: Record<string, StepModule> = {
  c01,
  c02,
  c03,
  c04,
  c05,
  c06,
  c07,
  c08,
  c09,
  c10,
  c11,
  c12,
  c13,
  c14,
  c15,
  c16,
  c17,
  c18,
  c19,
  c20,
  c21,
  c22,
  c23,
  c24,
};

/** The course step that teaches a lab lesson: l01 → c07 … l12 → c18. */
export function stepOfLesson(lessonId: string): string | null {
  const n = Number(lessonId.replace(/^l/, ""));
  if (!Number.isInteger(n) || n < 1 || n > 12) return null;
  return `c${String(n + 6).padStart(2, "0")}`;
}

/** The guess reveal of a lab lesson, from the step that teaches it. */
export function revealFor(lessonId: string): StepModule["guessReveal"] | undefined {
  const step = stepOfLesson(lessonId);
  return step ? STEP_MODULES[step]?.guessReveal : undefined;
}

/** The step's own animation; a step without a module renders nothing. */
export function StepAnimation(props: StepAnimProps) {
  const module = STEP_MODULES[props.step.step.id];
  if (!module) return null;
  const Animation = module.Animation;
  return <Animation {...props} />;
}
