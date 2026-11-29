import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary } from "@/test/fake-api";

const OPTIONS = ["A", "B", "C"];
const BATCH = [1, 8, 32];
const STEPS = [800, 100, 25];

function lesson(state: "finished" | "running"): LabLesson {
  const base = labLesson("l07");
  return {
    ...base,
    status: {
      ...base.status,
      state,
      variant: state === "running" ? "batch-8" : null,
      done: state === "finished" ? base.results.map((r) => r.name) : ["batch-1"],
    },
    results: base.results.map((r, i) => ({
      ...r,
      lines: [
        {
          v: 1,
          step: 1,
          total_steps: STEPS[i],
          loss: 3,
          learning_rate: 1e-3,
          grad_norm: 1,
          elapsed_s: 1,
          dev_loss: null,
        },
        {
          v: 1,
          step: STEPS[i] / 2,
          total_steps: STEPS[i],
          loss: 2.4 - i * 0.1,
          learning_rate: 1e-3,
          grad_norm: 1,
          elapsed_s: 2,
          dev_loss: null,
        },
        {
          v: 1,
          step: STEPS[i],
          total_steps: STEPS[i],
          loss: 2,
          learning_rate: 1e-3,
          grad_norm: 1,
          elapsed_s: 3,
          dev_loss: 2.1,
        },
      ],
      summary:
        state === "finished" || i === 0
          ? labSummary({
              lesson: "l07",
              variant: r.name,
              label: r.label,
              config: { batch_size: BATCH[i] },
              steps: STEPS[i],
              seconds_per_step: 0.5 + i,
              dev_loss_after: 2.1 - i * 0.05,
            })
          : null,
    })),
  };
}

function show(lab: LabLesson | null, live: boolean) {
  const Anim = STEP_MODULES["c13"].Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Anim step={courseStep("c13")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c13 batch size animation", () => {
  it("AC12.5.14 shows the lesson's real step counts as text", () => {
    const { container } = show(lesson("finished"), false);
    expect(container.textContent).toContain("800 steps");
    expect(container.textContent).toContain("25 steps");
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
    expect(container.textContent).not.toContain("Example numbers");
  });

  it("AC12.5.14 shows the example badge without data", () => {
    const { container } = show(labLesson("l07"), false);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.querySelector('[data-anim="c13"]')).not.toBeNull();
  });

  it("AC12.5.15 live shows the running variant and its step", () => {
    const { container } = show(lesson("running"), true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("Now training Batch size 8: step 100 of 100");
  });

  it("AC12.5.16 reveal picks the fewer-steps option and quotes numbers, null before the end", () => {
    const guess = STEP_MODULES["c13"].guessReveal!;
    expect(guess(lesson("running").results, OPTIONS)).toBeNull();
    const r = guess(lesson("finished").results, OPTIONS);
    expect(r?.right).toBe("A");
    expect(r?.why).toContain("800 steps");
    expect(r?.why).toContain("25 steps");
  });
});
