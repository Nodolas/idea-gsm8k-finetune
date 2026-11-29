import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson, LabMetricsLine } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary } from "@/test/fake-api";

const Anim = STEP_MODULES["c16"].Animation;

function line(
  step: number,
  loss: number | null,
  lr: number | null,
  dev: number | null = null,
): LabMetricsLine {
  return {
    v: 1,
    step,
    total_steps: 40,
    loss,
    learning_rate: lr,
    grad_norm: 1,
    elapsed_s: step,
    dev_loss: dev,
  };
}

function lesson(state: "finished" | "running"): LabLesson {
  const base = labLesson("l10");
  const devs = [2.1, 2.3, 3.4];
  const firsts = [2.9, 3.0, 4.6];
  return {
    ...base,
    status: { ...base.status, state, variant: state === "running" ? "constant" : null },
    results: base.results.map((r, i) => ({
      ...r,
      lines: [line(1, firsts[i], 1e-4), line(20, 2.4, 2e-4), line(40, 2.0, i === 0 ? 0 : 2e-4)],
      summary:
        state === "finished"
          ? labSummary({
              lesson: "l10",
              variant: r.name,
              train_loss_first: firsts[i],
              dev_loss_after: devs[i],
            })
          : null,
    })),
  };
}

function show(lab: LabLesson | null, live = false) {
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Anim step={courseStep("c16")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c16", () => {
  it("AC12.5.14 shows numbers from the run's own data", () => {
    show(lesson("finished"));
    expect(screen.getByText(/dev loss after 3\.40/)).toBeTruthy();
    expect(screen.queryByText(/Example numbers/)).toBeNull();
  });

  it("AC12.5.14 shows the example badge without data", () => {
    show(labLesson("l10"));
    expect(screen.getByText(/Example numbers, run the step to see yours/)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.15 live data marks the stage live and shows the progress", () => {
    const { container } = show(lesson("running"), true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(screen.getAllByText(/step 40 of 40/).length).toBeGreaterThan(0);
  });

  it("AC12.5.16 reveals the hot start spike and returns null before the end", () => {
    const options = ["A spike", "B faster", "C nothing"];
    expect(STEP_MODULES["c16"].guessReveal?.(lesson("running").results, options)).toBeNull();
    const r = STEP_MODULES["c16"].guessReveal?.(lesson("finished").results, options);
    expect(r?.right).toBe("A spike");
    expect(r?.why).toContain("3.40");
  });
});
