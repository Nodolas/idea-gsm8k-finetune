/** Step c07's "See it" animation (placeholder; the step builder replaces this file). */
import { AnimStage, allEnded } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";

function Animation({ live }: StepAnimProps) {
  return (
    <AnimStage
      stepId="c07"
      title="What this step shows"
      live={live}
      example
      scenes={[
        {
          title: "The big picture",
          caption: "Placeholder animation for step c07 until it is reworked.",
        },
      ]}
    >
      {() => null}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
  guessReveal: (results, options) =>
    allEnded(results) && options.length > 0
      ? {
          right: options[0],
          why: "Placeholder until this step is reworked: the reveal reads the run.",
        }
      : null,
};
export default stepModule;
