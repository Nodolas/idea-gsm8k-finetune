/** Step c07 ("What a fine-tune does"): the animation and the guess reveal (AC12.5.14-AC12.5.16). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson, LabVariantResult } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary, LAB_LESSONS } from "@/test/fake-api";

const mod = STEP_MODULES["c07"];
const line = (step: number, loss: number | null, dev: number | null) => ({
  v: 1,
  step,
  total_steps: 10,
  loss,
  learning_rate: 1e-3,
  grad_norm: 1,
  elapsed_s: step,
  dev_loss: dev,
});

function finished(): LabLesson {
  const base = labLesson("l01");
  return {
    ...base,
    status: { ...base.status, state: "finished", done: ["baseline"] },
    results: [
      {
        name: "baseline",
        label: "Baseline",
        lines: [line(0, null, 2.81), line(5, 2.1, null), line(10, 1.6, 1.47)],
        summary: labSummary({
          dev_loss_before: 2.81,
          dev_loss_after: 1.47,
          format_rate_before: 0.02,
          format_rate_after: 0.91,
          accuracy_before: 0,
          accuracy_after: 0.0234,
        }),
      },
    ],
  };
}

function show(lab: LabLesson | null, live = false) {
  const Animation = mod.Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={courseStep("c07")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const result = (format: [number, number], acc: [number, number]): LabVariantResult => ({
  name: "baseline",
  label: "Baseline",
  lines: [],
  summary: labSummary({
    format_rate_before: format[0],
    format_rate_after: format[1],
    accuracy_before: acc[0],
    accuracy_after: acc[1],
  }),
});

describe("step c07", () => {
  it("AC12.5.14 shows numbers from the run in the facts", () => {
    const { container } = show(finished());
    expect(container.querySelector('[data-anim="c07"]')).not.toBeNull();
    expect(container.textContent).toContain("91%");
    expect(container.textContent).toContain("1.47");
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
    expect(container.textContent).not.toContain("Example numbers");
  });

  it("AC12.5.14 without data shows the example badge", () => {
    const { container } = show(null);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/NaN|undefined/);
  });

  it("AC12.5.15 live shows the running step", () => {
    const base = labLesson("l01");
    const lab: LabLesson = {
      ...base,
      status: { ...base.status, state: "running", variant: "baseline" },
      results: [
        {
          name: "baseline",
          label: "Baseline",
          lines: [line(0, null, 2.8), line(4, 2.2, null)],
          summary: null,
        },
      ],
    };
    const { container } = show(lab, true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("step 4 of 10");
  });

  it("AC12.5.16 picks the format-improves option and waits for the end", () => {
    const options = LAB_LESSONS[0].guess_options;
    expect(
      mod.guessReveal?.([{ ...result([0, 0.9], [0, 0.02]), summary: null }], options),
    ).toBeNull();
    const out = mod.guessReveal?.([result([0.02, 0.9], [0, 0.02])], options);
    expect(out?.right).toBe(options[1]);
    expect(out?.why).toContain("90%");
  });

  it("AC12.5.16 picks the accuracy option when accuracy jumps", () => {
    const options = LAB_LESSONS[0].guess_options;
    const out = mod.guessReveal?.([result([0.1, 0.9], [0.05, 0.8])], options);
    expect(out?.right).toBe(options[0]);
  });
});
