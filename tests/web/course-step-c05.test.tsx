import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { CourseRun, Status } from "@/lib/api";
import { courseRun, courseStep, fakeApi } from "@/test/fake-api";

function draw(runs: CourseRun[], live = false, status: Status | null = null) {
  const step = { ...courseStep("c05"), runs };
  const Anim = STEP_MODULES["c05"].Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Anim step={step} lab={null} live={live} status={status} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const done = (run: string, accuracy: number, lo: number, hi: number) =>
  courseRun({
    run,
    state: "finished",
    accuracy,
    interval_low: lo,
    interval_high: hi,
    minutes: 2.5,
  });

describe("c05 animation", () => {
  it("AC12.5.14 shows the accuracy of the finished runs", () => {
    const { container } = draw([done("qwen3-17", 0.76, 0.67, 0.83), done("pythia", 0, 0, 0.04)]);
    expect(container.querySelector('[data-anim="c05"]')).not.toBeNull();
    expect(container.textContent).toContain("Qwen3-1.7B 76%");
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
    expect(container.textContent).not.toContain("Example numbers");
  });

  it("AC12.5.14 without data shows the example badge", () => {
    const { container } = draw([courseRun({ run: "pythia" })]);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
  });

  it("AC12.5.15 live shows the run's scoring progress", () => {
    const status = {
      status: "running",
      run_id: "course-c05-qwen25-2",
      reason: null,
      log_tail: [],
      started_at: null,
      last_run: null,
      evaluation: { split: "dev", scored: 37, total: 100 },
    } as unknown as Status;
    const { container } = draw(
      [done("pythia", 0, 0, 0.04), courseRun({ run: "qwen25", state: "running" })],
      true,
      status,
    );
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("37 of 100");
  });
});
