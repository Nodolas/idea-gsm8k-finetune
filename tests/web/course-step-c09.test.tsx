/** c09 (lesson l03, epochs and overfitting): the animation and the guess reveal (AC12.5.14-AC12.5.16). */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson, LabMetricsLine } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary } from "@/test/fake-api";

const mod = STEP_MODULES["c09"];
const line = (step: number, loss: number | null, dev: number | null) => ({
  v: 1,
  step,
  total_steps: 40,
  loss,
  learning_rate: 1e-3,
  grad_norm: 1,
  elapsed_s: step,
  dev_loss: dev,
});

function lesson(state: "finished" | "running"): LabLesson {
  const base = labLesson("l03");
  const specs = [
    {
      lines: [line(10, 2, 1.9), line(20, 1, 1.7), line(40, 0.3, 2.2)],
      best: 1.7,
      bestStep: 20,
      after: 2.2,
      tl: 0.3,
    },
    { lines: [line(10, 2.1, 2), line(40, 1.6, 1.6)], best: 1.6, bestStep: 40, after: 1.6, tl: 1.6 },
  ];
  return {
    ...base,
    status: { ...base.status, state, variant: state === "running" ? base.results[0].name : null },
    results: base.results.map((r, i) => ({
      ...r,
      lines: specs[i].lines as LabMetricsLine[],
      summary:
        state === "finished"
          ? labSummary({
              variant: r.name,
              dev_loss_best: specs[i].best,
              dev_loss_best_step: specs[i].bestStep,
              dev_loss_after: specs[i].after,
              train_loss_last: specs[i].tl,
              steps: 40,
            })
          : null,
    })),
  };
}

function view(lab: LabLesson | null, live = false) {
  const A = mod.Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <A step={courseStep("c09")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c09", () => {
  it("AC12.5.14 shows numbers from the run in the facts", () => {
    view(lesson("finished"));
    expect(screen.getByText(/best dev loss 1\.700 at step 20/)).toBeTruthy();
    expect(screen.getByText(/gap 0\.500/)).toBeTruthy();
  });
  it("AC12.5.14 shows the example badge without data", () => {
    view(null);
    expect(screen.getByText(/Example numbers/)).toBeTruthy();
  });
  it("AC12.5.15 live data sets data-live and shows progress", () => {
    const { container } = view(lesson("running"), true);
    expect(container.querySelector('[data-live="true"]')).toBeTruthy();
    expect(container.textContent).toMatch(/step 40 of 40/);
  });
  it("AC12.5.16 guessReveal picks the 768-once option and waits for the end", () => {
    const opts = ["same", "repeat", "different"];
    expect(mod.guessReveal?.(lesson("running").results, opts)).toBeNull();
    const r = mod.guessReveal?.(lesson("finished").results, opts);
    expect(r?.right).toBe("different");
    expect(r?.why).toMatch(/2\.200/);
  });
});
