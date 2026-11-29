/** Step c08 ("Learning rate"): the animation and the guess reveal (AC12.5.14-AC12.5.16). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson } from "@/lib/api";
import { courseStep, fakeApi, labLesson, labSummary, LAB_LESSONS } from "@/test/fake-api";

const mod = STEP_MODULES["c08"];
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
const DEV = [3.31, 2.81, 2.43, 4.44];
const NAMES = ["lr-1e-5", "lr-1e-4", "lr-1e-3", "lr-1e-2"];

function finished(dev = DEV): LabLesson {
  const base = labLesson("l02");
  return {
    ...base,
    status: { ...base.status, state: "finished", done: NAMES },
    results: base.results.map((r, i) => ({
      ...r,
      lines: [line(0, null, 3.44), line(5, dev[i] + 0.2, null), line(10, dev[i], dev[i])],
      summary: labSummary({ lesson: "l02", variant: r.name, dev_loss_after: dev[i] }),
    })),
  };
}

function show(lab: LabLesson | null, live = false) {
  const Animation = mod.Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={courseStep("c08")} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const OPTIONS = [...(LAB_LESSONS.find((l) => l.id === "l02")?.guess_options ?? ["a", "b", "c"])];

describe("c08 learning rate", () => {
  it("AC12.5.14 shows the real dev loss of the best learning rate", () => {
    const { container } = show(finished());
    expect(container.querySelector('[data-anim="c08"]')).not.toBeNull();
    expect(container.textContent).toContain("2.43");
    expect(container.textContent).toContain("4.44");
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
    expect(container.textContent).not.toContain("Example numbers");
  });

  it("AC12.5.14 starts with the big picture and has several scenes", () => {
    const { container } = show(finished());
    const tabs = container.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBeGreaterThanOrEqual(3);
    expect(tabs[0].textContent).toContain("The big picture");
  });

  it("AC12.5.14 without results it shows the example badge", () => {
    const { container } = show(labLesson("l02"));
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/NaN|undefined/);
  });

  it("AC12.5.15 a running lesson is live and shows the step of the running variant", () => {
    const base = labLesson("l02");
    const lab: LabLesson = {
      ...base,
      status: { ...base.status, state: "running", variant: "lr-1e-4", done: ["lr-1e-5"] },
      results: base.results.map((r) =>
        r.name === "lr-1e-4" ? { ...r, lines: [line(2, 3.3, null), line(4, 3.1, null)] } : r,
      ),
    };
    const { container } = show(lab, true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("step 4 of 10");
    expect(container.textContent).toContain("1e-4");
  });

  it("AC12.5.16 the reveal picks the middle option when a middle rate wins", () => {
    const reveal = mod.guessReveal?.(finished().results, OPTIONS);
    expect(reveal?.right).toBe(OPTIONS[1]);
    expect(reveal?.why).toContain("2.43");
  });

  it("AC12.5.16 the reveal is null before every variant ended", () => {
    const lab = finished();
    lab.results[3] = { ...lab.results[3], summary: null };
    expect(mod.guessReveal?.(lab.results, OPTIONS)).toBeNull();
  });

  it("AC12.5.16 the reveal picks the smallest option when it has the lowest loss", () => {
    const reveal = mod.guessReveal?.(finished([2.0, 2.5, 3.0, 4.0]).results, OPTIONS);
    expect(reveal?.right).toBe(OPTIONS[0]);
  });
});
