/** Step c11 (LoRA rank): its animation and guess reveal (AC12.5.14, AC12.5.15, AC12.5.16). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson, LabVariantResult } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary } from "@/test/fake-api";

const OPTIONS = ["falls a lot", "barely changes", "rises"];
const RANKS: Record<string, number> = { "rank-1": 1, "rank-8": 8, "rank-64": 64 };
const PARAMS: Record<string, number> = { "rank-1": 24576, "rank-8": 196608, "rank-64": 1572864 };

function lines(dev: number) {
  return [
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
      loss: 2.5,
      learning_rate: 1e-3,
      grad_norm: 1,
      elapsed_s: 1,
      dev_loss: null,
    },
    {
      v: 1,
      step: 10,
      total_steps: 10,
      loss: 2,
      learning_rate: 1e-3,
      grad_norm: 1,
      elapsed_s: 2,
      dev_loss: dev,
    },
  ];
}

function results(devs: number[]): LabVariantResult[] {
  return labLesson("l05").results.map((r, i) => ({
    ...r,
    lines: lines(devs[i]),
    summary: labSummary({
      lesson: "l05",
      variant: r.name,
      label: r.label,
      config: { lora_rank: RANKS[r.name] },
      trainable_params: PARAMS[r.name],
      dev_loss_after: devs[i],
    }),
  }));
}

function finished(devs: number[]): LabLesson {
  const base = labLesson("l05");
  return {
    ...base,
    status: { ...base.status, state: "finished", done: base.results.map((r) => r.name) },
    results: results(devs),
  };
}

function renderAnim(lab: LabLesson | null, live = false) {
  const Animation = STEP_MODULES["c11"].Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={courseStep("c11")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c11 LoRA rank", () => {
  it("AC12.5.14 shows a trainable-weights number taken from the run", () => {
    const { container } = renderAnim(finished([2.1, 2.05, 2.04]));
    expect(container.querySelector('[data-anim="c11"]')).not.toBeNull();
    expect(container.textContent).toMatch(/1[.,]57|1,572,864|1\.6M|1572864/);
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
    expect(container.textContent).not.toContain("Example numbers");
  });

  it("AC12.5.14 without data shows the example badge and no broken values", () => {
    const { container } = renderAnim(null);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.15 live data sets data-live and shows the running variant's progress", () => {
    const base = labLesson("l05");
    const lab: LabLesson = {
      ...base,
      status: { ...base.status, state: "running", variant: "rank-8" },
      results: base.results.map((r) =>
        r.name === "rank-8" ? { ...r, lines: lines(2.1).slice(0, 2) } : r,
      ),
    };
    const { container } = renderAnim(lab, true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toMatch(/Rank 8/);
    expect(container.textContent).toMatch(/step 5 of 10/i);
  });

  it("AC12.5.16 the reveal is null until every variant has a summary", () => {
    const partial = results([2.1, 2.05, 2.04]).map((r, i) =>
      i === 2 ? { ...r, summary: null } : r,
    );
    expect(STEP_MODULES["c11"].guessReveal?.(partial, OPTIONS)).toBeNull();
  });

  it("AC12.5.16 the reveal picks 'barely changes' when rank 64 is close to rank 8", () => {
    const reveal = STEP_MODULES["c11"].guessReveal?.(results([2.12, 2.05, 2.04]), OPTIONS);
    expect(reveal?.right).toBe(OPTIONS[1]);
    expect(reveal?.why).toMatch(/2\.05/);
    expect(reveal?.why).toMatch(/2\.04/);
  });

  it("AC12.5.16 the reveal picks 'falls a lot' when rank 64 is much lower", () => {
    const reveal = STEP_MODULES["c11"].guessReveal?.(results([2.9, 2.6, 1.8]), OPTIONS);
    expect(reveal?.right).toBe(OPTIONS[0]);
  });

  it("AC12.5.16 the reveal picks 'rises' when rank 64 is clearly higher", () => {
    const reveal = STEP_MODULES["c11"].guessReveal?.(results([2.0, 2.0, 2.2]), OPTIONS);
    expect(reveal?.right).toBe(OPTIONS[2]);
  });
});
