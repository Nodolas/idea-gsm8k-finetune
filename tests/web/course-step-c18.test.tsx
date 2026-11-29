/** Step c18 "Where the time goes": animation, live state and guess reveal (AC12.5.14-AC12.5.16). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary, LAB_LESSONS } from "@/test/fake-api";

const OPTIONS = LAB_LESSONS.find((l) => l.id === "l12")!.guess_options;

function finished(): LabLesson {
  const base = labLesson("l12");
  const data: Record<string, [number, number, number | null]> = {
    "tokenize-once": [0.46, 0.4, null],
    "by-length": [0.4, 0.07, null],
    retokenize: [0.49, 0.4, 0.02],
  };
  return {
    ...base,
    lesson: { ...base.lesson, state: "finished" },
    status: { ...base.status, state: "finished", done: base.results.map((r) => r.name) },
    results: base.results.map((r) => {
      const [sps, pad, re] = data[r.name];
      return {
        ...r,
        summary: labSummary({
          lesson: "l12",
          variant: r.name,
          label: r.label,
          seconds_per_step: sps,
          padding_fraction: pad,
          retokenize_seconds_per_step: re,
          tokenize_seconds: 1.37,
          seconds: 60,
        }),
      };
    }),
  };
}

function view(lab: LabLesson | null, live = false) {
  const Animation = STEP_MODULES.c18.Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={courseStep("c18")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("AC12.5.14 c18 animation", () => {
  it("AC12.5.14 with real results shows the measured numbers", () => {
    const { container } = view(finished());
    const text = container.textContent ?? "";
    expect(text).toContain("0.49");
    expect(text).toContain("40%");
    expect(text).toContain("1.37");
    expect(text).not.toContain("Example numbers");
    expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.14 without data shows the example badge", () => {
    const { container } = view(null);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
  });
});

describe("AC12.5.15 c18 live", () => {
  it("AC12.5.15 live data marks the stage live and shows the step counter", () => {
    const base = finished();
    const running: LabLesson = {
      ...base,
      status: { ...base.status, state: "running", variant: "by-length", done: ["tokenize-once"] },
      results: base.results.map((r) =>
        r.name === "by-length"
          ? {
              ...r,
              summary: null,
              lines: [
                {
                  v: 1,
                  step: 12,
                  total_steps: 40,
                  loss: 2.1,
                  learning_rate: 1e-3,
                  grad_norm: 1,
                  elapsed_s: 5,
                  dev_loss: null,
                },
              ],
            }
          : r,
      ),
    };
    const { container } = view(running, true);
    expect(container.querySelector('[data-anim="c18"][data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("step 12 of 40");
  });
});

describe("AC12.5.16 c18 guess reveal", () => {
  it("AC12.5.16 returns null before every variant has a summary", () => {
    expect(STEP_MODULES.c18.guessReveal?.(labLesson("l12").results, OPTIONS)).toBeNull();
  });

  it("AC12.5.16 padding waste beats re-tokenizing: picks the padding option", () => {
    const reveal = STEP_MODULES.c18.guessReveal?.(finished().results, OPTIONS);
    expect(reveal?.right).toBe(OPTIONS[1]);
    expect(reveal?.why).toContain("0.02");
  });

  it("AC12.5.16 picks the tokenizing option when re-tokenizing costs more than the padding", () => {
    const lesson = finished();
    const results = lesson.results.map((r) =>
      r.name === "retokenize" && r.summary
        ? { ...r, summary: { ...r.summary, retokenize_seconds_per_step: 0.9 } }
        : r,
    );
    expect(STEP_MODULES.c18.guessReveal?.(results, OPTIONS)?.right).toBe(OPTIONS[0]);
  });
});
