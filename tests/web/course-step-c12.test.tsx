/** Step c12 (LoRA or every weight): the See it animation and the guess reveal (AC12.5.14-AC12.5.16). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary } from "@/test/fake-api";

const lines = (scale: number) => [
  {
    v: 1,
    step: 0,
    total_steps: 10,
    loss: null,
    learning_rate: null,
    grad_norm: null,
    elapsed_s: 0,
    dev_loss: 3,
  },
  {
    v: 1,
    step: 5,
    total_steps: 10,
    loss: 2.5 * scale,
    learning_rate: 1e-3,
    grad_norm: 1,
    elapsed_s: 1,
    dev_loss: null,
  },
  {
    v: 1,
    step: 10,
    total_steps: 10,
    loss: 2 * scale,
    learning_rate: 1e-3,
    grad_norm: 1,
    elapsed_s: 2,
    dev_loss: 2.2 * scale,
  },
];

function finished(fullDev: number, loraDev: number, fullSec = 2.4): LabLesson {
  const base = labLesson("l06");
  return {
    ...base,
    status: { ...base.status, state: "finished", done: ["lora", "full"] },
    results: [
      {
        name: "lora",
        label: "LoRA adapters",
        lines: lines(1),
        summary: labSummary({
          lesson: "l06",
          variant: "lora",
          trainable_params: 196608,
          dev_loss_after: loraDev,
        }),
      },
      {
        name: "full",
        label: "Every weight",
        lines: lines(0.9),
        summary: labSummary({
          lesson: "l06",
          variant: "full",
          trainable_params: 30494720,
          seconds_per_step: fullSec,
          peak_memory_mb: 1850,
          dev_loss_after: fullDev,
        }),
      },
    ],
  };
}

function show(lab: LabLesson | null, live = false) {
  const Animation = STEP_MODULES["c12"].Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={courseStep("c12")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c12", () => {
  it("AC12.5.14 shows numbers from the finished lesson", () => {
    const { container } = show(finished(1.31, 1.52));
    const root = container.querySelector('[data-anim="c12"]');
    expect(root).not.toBeNull();
    expect(root?.textContent).toContain("1.31");
    expect(root?.textContent).toContain("196,608");
    expect(root?.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.14 shows the example badge without data", () => {
    const { container } = show(null);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/NaN|undefined/);
  });

  it("AC12.5.15 marks live and shows the running step", () => {
    const lab = finished(1.3, 1.5);
    lab.status = { ...lab.status, state: "running", variant: "full" };
    lab.results[1] = { ...lab.results[1], summary: null };
    const { container } = show(lab, true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("step 10 of 10");
  });

  it("AC12.5.16 picks the right option from results and waits for the end", () => {
    const guess = STEP_MODULES["c12"].guessReveal!;
    const options = ["A", "B", "C"];
    const lab = finished(1.31, 1.52);
    const reveal = guess(lab.results, options);
    expect(reveal?.right).toBe("A");
    expect(reveal?.why).toContain("1.31");
    const faster = guess(finished(1.4, 1.3, 0.5).results, options);
    expect(faster?.right).toBe("B");
    const open = lab.results.map((r, i) => (i === 1 ? { ...r, summary: null } : r));
    expect(guess(open, options)).toBeNull();
  });
});
