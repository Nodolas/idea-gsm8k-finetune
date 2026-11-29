/** Step c04's "See it" animation (placeholder; the step builder replaces this file). */
import { AnimStage } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";

function Animation({ live }: StepAnimProps) {
  return (
    <AnimStage
      stepId="c04"
      title="What this step shows"
      live={live}
      example
      scenes={[
        {
          title: "The big picture",
          caption: "Placeholder animation for step c04 until it is reworked.",
        },
      ]}
    >
      {() => null}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
