/** c10 "How much data": the animation (AC12.5.14, AC12.5.15) and the guess reveal (AC12.5.16). */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson, LabMetricsLine } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary, LAB_LESSONS } from "@/test/fake-api";

const mod = STEP_MODULES["c10"];
const OPTIONS = LAB_LESSONS.find((l) => l.id === "l04")!.guess_options;

function line(
  step: number,
  total: number,
  loss: number | null,
  dev: number | null,
): LabMetricsLine {
  return {
    v: 1,
    step,
    total_steps: total,
    loss,
    learning_rate: 1e-3,
    grad_norm: 1,
    elapsed_s: step,
    dev_loss: dev,
  };
}

function finished(devs: [number, number, number]): LabLesson {
  const base = labLesson("l04");
  const ns = [200, 800, 1600];
  return {
    ...base,
    status: { ...base.status, state: "finished", done: base.results.map((r) => r.name) },
    results: base.results.map((r, i) => ({
      ...r,
      lines: [line(0, 10, null, 3), line(5, 10, 2.5, null), line(10, 10, 2, devs[i])],
      summary: labSummary({
        lesson: "l04",
        variant: r.name,
        label: r.label,
        config: { train_examples: ns[i] },
        seconds: 60 * (i + 1) * (i + 1),
        dev_loss_before: 3,
        dev_loss_after: devs[i],
      }),
    })),
  };
}

function show(lab: LabLesson | null, live = false) {
  const api = fakeApi();
  const Animation = mod.Animation;
  return render(
    <ApiProvider api={api}>
      <MemoryRouter>
        <Animation step={courseStep("c10")} lab={lab} live={live} status={null} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c10", () => {
  it("AC12.5.14 shows a dev loss and minutes taken from the run's summaries", () => {
    const { container } = show(finished([2.4, 1.9, 1.75]));
    expect(container.querySelector('[data-anim="c10"]')).not.toBeNull();
    expect(container.textContent).toContain("1.75");
    expect(container.textContent).toContain("1,600");
    expect(screen.queryByText(/Example numbers/)).toBeNull();
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.14 without data shows the example badge and no NaN", () => {
    const { container } = show(labLesson("l04"));
    expect(screen.getByText(/Example numbers, run the step to see yours/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.15 live data sets data-live and shows the running variant's progress", () => {
    const base = labLesson("l04");
    const lab: LabLesson = {
      ...base,
      status: { ...base.status, state: "running", variant: "data-800" },
      results: base.results.map((r) =>
        r.name === "data-800"
          ? { ...r, lines: [line(3, 40, 2.7, null), line(7, 40, 2.5, null)] }
          : r,
      ),
    };
    const { container } = show(lab, true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toMatch(/step 7 of 40/);
  });

  it("AC12.5.16 guessReveal is null until every variant ended", () => {
    expect(mod.guessReveal?.(labLesson("l04").results, [...OPTIONS])).toBeNull();
  });

  it("AC12.5.16 guessReveal picks 'gains less' when the second doubling gains less", () => {
    const reveal = mod.guessReveal?.(finished([2.4, 1.9, 1.75]).results, [...OPTIONS]);
    expect(reveal?.right).toBe(OPTIONS[1]);
    expect(reveal?.why).toContain("1.75");
  });

  it("AC12.5.16 guessReveal picks 'nothing' when 1,600 is no better than 800", () => {
    const reveal = mod.guessReveal?.(finished([2.4, 1.9, 1.9]).results, [...OPTIONS]);
    expect(reveal?.right).toBe(OPTIONS[2]);
  });
});
