/** c01 "How a base model is scored": its animation (AC12.5.14, AC12.5.15). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import { courseRun, courseStep, fakeApi, serviceStatus } from "@/test/fake-api";

function show(
  step = courseStep("c01"),
  live = false,
  status: ReturnType<typeof serviceStatus> | null = null,
) {
  const { Animation } = STEP_MODULES["c01"];
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} status={status} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const finished = courseStep("c01", {
  runs: [
    courseRun({
      run: "base-06",
      state: "finished",
      accuracy: 0.53,
      interval_low: 0.43,
      interval_high: 0.63,
      minutes: 4.2,
    }),
  ],
});

describe("c01 animation", () => {
  it("AC12.5.14 shows the run's accuracy, interval and minutes from the data", () => {
    const { container } = show(finished);
    const text = container.textContent ?? "";
    expect(text).toContain("53");
    expect(text).toContain("43");
    expect(text).toContain("63");
    expect(text).toContain("4.2");
    expect(text).not.toContain("Example numbers");
    expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.14 starts with the big picture and has five scenes", () => {
    const { container } = show(finished);
    const tabs = container.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBe(5);
    expect(tabs[0].textContent).toContain("The big picture");
  });

  it("AC12.5.14 without a finished run it shows the example badge", () => {
    const { container } = show(courseStep("c01"));
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.15 live shows the scoring progress from the status", () => {
    const running = courseStep("c01", { runs: [courseRun({ run: "base-06", state: "running" })] });
    const status = serviceStatus({
      status: "RUNNING",
      run_id: "course-c01-base-06-1",
      evaluation: { split: "dev", scored: 37, total: 100 },
    });
    const { container } = show(running, true, status);
    expect(container.querySelector('[data-anim="c01"][data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("37 of 100");
  });

  it("AC12.5.15 live without progress yet says the run is waiting or loading", () => {
    const queued = courseStep("c01", { runs: [courseRun({ run: "base-06", state: "queued" })] });
    const { container } = show(queued, true, null);
    expect(container.textContent).toMatch(/queued/i);
  });
});
