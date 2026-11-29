/** Step c15 (Answer format, lab lesson l09): its animation and guess reveal (AC12.5.14-AC12.5.16). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary, LAB_LESSONS } from "@/test/fake-api";

function lines(loss: number) {
  return [
    {
      v: 1,
      step: 0,
      total_steps: 10,
      loss: null,
      learning_rate: null,
      grad_norm: null,
      elapsed_s: 0,
      dev_loss: loss + 0.5,
    },
    {
      v: 1,
      step: 5,
      total_steps: 10,
      loss: loss + 0.2,
      learning_rate: 1e-3,
      grad_norm: 1,
      elapsed_s: 1,
      dev_loss: null,
    },
    {
      v: 1,
      step: 10,
      total_steps: 10,
      loss,
      learning_rate: 1e-3,
      grad_norm: 1,
      elapsed_s: 2,
      dev_loss: loss + 0.1,
    },
  ];
}

function finished(accStep: number, accTerse: number): LabLesson {
  const base = labLesson("l09");
  const acc = [accStep, accTerse];
  return {
    ...base,
    status: { ...base.status, state: "finished", done: base.results.map((r) => r.name) },
    results: base.results.map((r, i) => ({
      ...r,
      lines: lines(1 + i),
      summary: labSummary({
        lesson: "l09",
        variant: r.name,
        label: r.label,
        accuracy_after: acc[i],
        format_rate_after: i === 0 ? 0.91 : 0.77,
        samples: [{ question: "Q?", gold: "5", before: "x", after: `sample-${r.name}` }],
      }),
    })),
  };
}

function show(lab: LabLesson | null, live = false) {
  const Animation = STEP_MODULES.c15.Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={courseStep("c15")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const options = LAB_LESSONS.find((l) => l.id === "l09")!.guess_options;

describe("c15 Answer format", () => {
  it("AC12.5.14 shows the accuracy and format rate of the run as text", () => {
    const { container } = show(finished(0.25, 0.05));
    const text = container.textContent ?? "";
    expect(text).toContain("25%");
    expect(text).toContain("91%");
    expect(text).toContain("sample-terse");
    expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.14 without data it shows the example badge", () => {
    const { container } = show(labLesson("l09"));
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
  });

  it("AC12.5.15 while the lesson runs it is live and shows the step progress", () => {
    const base = finished(0.2, 0.1);
    const running: LabLesson = {
      ...base,
      status: { ...base.status, state: "running", variant: "terse", done: ["step-by-step"] },
      results: [base.results[0], { ...base.results[1], summary: null }],
    };
    const { container } = show(running, true);
    expect(container.querySelector('[data-anim="c15"][data-live="true"]')).not.toBeNull();
    expect(container.textContent).toMatch(/step 10 of 10/i);
  });

  it("AC12.5.16 guessReveal is null before the end and picks step-by-step when it is more accurate", () => {
    const reveal = STEP_MODULES.c15.guessReveal!;
    expect(reveal(labLesson("l09").results, options)).toBeNull();
    const r = reveal(finished(0.25, 0.05).results, options);
    expect(r?.right).toBe(options[1]);
    expect(r?.why).toContain("25%");
  });

  it("AC12.5.16 guessReveal picks the terse option when number-only wins, and the third when level", () => {
    const reveal = STEP_MODULES.c15.guessReveal!;
    expect(reveal(finished(0.05, 0.25).results, options)?.right).toBe(options[0]);
    expect(reveal(finished(0.1, 0.1).results, options)?.right).toBe(options[2]);
  });
});
