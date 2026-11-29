import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary } from "@/test/fake-api";

const module = STEP_MODULES["c17"];

function lines(base: number) {
  return [0, 50, 100].map((step, i) => ({
    v: 1,
    step,
    total_steps: 100,
    loss: base + 1 - i * 0.4,
    learning_rate: 1e-4,
    grad_norm: 1,
    elapsed_s: step,
    dev_loss: base + 1 - i * 0.4,
  }));
}

function finished(): LabLesson {
  const finals = [1.5, 1.52, 1.58];
  return labLesson("l11", {
    status: {
      state: "finished",
      variant: null,
      done: [],
      started_at: null,
      ended_at: null,
      message: null,
    },
    results: finals.map((f, i) => ({
      name: `seed-${i + 1}`,
      label: `Seed ${i + 1}`,
      lines: lines(f - 0.2),
      summary: labSummary({ lesson: "l11", variant: `seed-${i + 1}`, dev_loss_after: f }),
    })),
  });
}

function show(lab: LabLesson | null, live = false) {
  const Animation = module.Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={courseStep("c17")} lab={lab} live={live} status={null} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c17", () => {
  it("AC12.5.14 shows the real final dev losses and the spread", () => {
    const { container } = show(finished());
    expect(container.textContent).toContain("1.580");
    expect(container.textContent).toContain("0.080");
  });

  it("AC12.5.14 without data shows the example badge", () => {
    const { container } = show(labLesson("l11"));
    expect(container.textContent).toContain("Example numbers");
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.15 live shows the live badge and the running step", () => {
    const lab = labLesson("l11", {
      status: {
        state: "running",
        variant: "seed-2",
        done: [],
        started_at: null,
        ended_at: null,
        message: null,
      },
      results: [
        { name: "seed-1", label: "Seed 1", lines: lines(1.3), summary: null },
        { name: "seed-2", label: "Seed 2", lines: lines(1.3).slice(0, 2), summary: null },
      ],
    });
    const { container } = show(lab, true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("step 50 of 100");
  });

  it("AC12.5.16 the reveal picks the small-spread option and is null before the end", () => {
    const options = ["identical", "slightly different", "very different"];
    const done = finished();
    expect(module.guessReveal?.(done.results, options)?.right).toBe("slightly different");
    expect(module.guessReveal?.(done.results, options)?.why).toContain("0.080");
    const partial = done.results.map((r, i) => (i === 2 ? { ...r, summary: null } : r));
    expect(module.guessReveal?.(partial, options)).toBeNull();
  });
});
