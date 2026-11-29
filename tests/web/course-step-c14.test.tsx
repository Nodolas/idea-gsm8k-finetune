/** c14 "What the loss counts": the See it animation and the guess reveal (AC12.5.14-AC12.5.16). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson, LabMetricsLine, LabVariantResult } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary } from "@/test/fake-api";

const Module = STEP_MODULES["c14"];

function line(step: number, loss: number | null, dev: number | null): LabMetricsLine {
  return {
    v: 1,
    step,
    total_steps: 10,
    loss,
    learning_rate: 1e-3,
    grad_norm: 1,
    elapsed_s: step,
    dev_loss: dev,
  };
}

function finished(devAnswer: number, devWhole: number): LabLesson {
  const base = labLesson("l08");
  const dev = [devAnswer, devWhole];
  return {
    ...base,
    lesson: { ...base.lesson, state: "finished" },
    status: { ...base.status, state: "finished", done: ["answer-only", "whole-text"] },
    results: base.results.map((r, i) => ({
      ...r,
      lines: [line(0, null, 3), line(5, 2.4 - i * 0.3, null), line(10, 1.9 - i * 0.3, dev[i])],
      summary: labSummary({
        lesson: "l08",
        variant: r.name,
        label: r.label,
        dev_loss_after: dev[i],
        accuracy_after: 0.05 + i * 0.01,
        format_rate_after: 0.5 + i * 0.1,
      }),
    })),
  };
}

function show(lab: LabLesson | null, live = false) {
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Module.Animation step={courseStep("c14")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("AC12.5.14 c14 animation", () => {
  it("AC12.5.14 shows the dev loss and accuracy of both variants from the run", () => {
    const { container } = show(finished(1.8, 1.95));
    const root = container.querySelector('[data-anim="c14"]');
    expect(root).not.toBeNull();
    const text = root?.textContent ?? "";
    expect(text).toContain("1.80");
    expect(text).toContain("1.95");
    expect(text).toContain("5.0%");
    expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
    expect(text).not.toContain("Example numbers");
  });

  it("AC12.5.14 has several scenes starting with the big picture", () => {
    const { container } = show(null);
    const tabs = container.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBeGreaterThanOrEqual(3);
    expect(tabs[0].textContent).toContain("The big picture");
  });
});

describe("AC12.5.15 c14 example and live", () => {
  it("AC12.5.15 without data shows the example badge", () => {
    const { container } = show(null);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
  });

  it("AC12.5.15 live shows the running variant and its step", () => {
    const base = labLesson("l08");
    const lab: LabLesson = {
      ...base,
      status: { ...base.status, state: "running", variant: "whole-text", done: ["answer-only"] },
      results: [
        {
          ...base.results[0],
          lines: [line(0, null, 3), line(10, 1.5, 2)],
          summary: labSummary({ variant: "answer-only", dev_loss_after: 2 }),
        },
        { ...base.results[1], lines: [line(0, null, 3), line(4, 2.2, null)], summary: null },
      ],
    };
    const { container } = show(lab, true);
    const root = container.querySelector('[data-anim="c14"]');
    expect(root?.getAttribute("data-live")).toBe("true");
    expect(root?.textContent).toMatch(/step 4 of 10/i);
    expect(root?.textContent).toContain("Question and answer");
  });
});

describe("AC12.5.16 c14 guess reveal", () => {
  const options = ["lower", "same or worse", "much worse"];
  const reveal = Module.guessReveal;

  it("AC12.5.16 is null before every variant has a summary", () => {
    const lab = finished(1.8, 1.9);
    const results: LabVariantResult[] = [lab.results[0], { ...lab.results[1], summary: null }];
    expect(reveal?.(results, options)).toBeNull();
  });

  it("AC12.5.16 picks 'about the same or worse' when whole-text is slightly worse", () => {
    const r = reveal?.(finished(1.8, 1.9).results, options);
    expect(r?.right).toBe("same or worse");
    expect(r?.why).toContain("1.80");
    expect(r?.why).toContain("1.90");
  });

  it("AC12.5.16 picks 'lower' when whole-text is clearly lower and 'much worse' when far higher", () => {
    expect(reveal?.(finished(1.8, 1.5).results, options)?.right).toBe("lower");
    expect(reveal?.(finished(1.8, 2.8).results, options)?.right).toBe("much worse");
  });
});
