/** c23 "Reinforcement learning with GRPO": its animation (AC12.5.14, AC12.5.15). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import { courseRun, courseStep, fakeApi, serviceStatus } from "@/test/fake-api";

function show(
  step = courseStep("c23"),
  live = false,
  status: ReturnType<typeof serviceStatus> | null = null,
) {
  const { Animation } = STEP_MODULES["c23"];
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} status={status} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const finished = courseStep("c23", {
  runs: [
    courseRun({
      run: "grpo",
      state: "finished",
      accuracy: 0.57,
      interval_low: 0.47,
      interval_high: 0.66,
      minutes: 11.8,
    }),
  ],
});

describe("c23 animation", () => {
  it("AC12.5.14 shows the run's accuracy, interval and minutes from the data", () => {
    const { container } = show(finished);
    const text = container.textContent ?? "";
    expect(text).toContain("57");
    expect(text).toContain("47");
    expect(text).toContain("66");
    expect(text).toContain("11.8");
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
    const { container } = show(courseStep("c23"));
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.15 live shows the scoring progress from the status", () => {
    const running = courseStep("c23", { runs: [courseRun({ run: "grpo", state: "running" })] });
    const status = serviceStatus({
      status: "RUNNING",
      run_id: "course-c23-grpo-1",
      evaluation: { split: "dev", scored: 40, total: 100 },
    });
    const { container } = show(running, true, status);
    expect(container.querySelector('[data-anim="c23"][data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("40 of 100");
  });

  it("AC12.5.15 live without progress yet says the run is queued or training", () => {
    const queued = courseStep("c23", { runs: [courseRun({ run: "grpo", state: "queued" })] });
    const { container } = show(queued, true, null);
    expect(container.textContent).toMatch(/queued/i);
  });
});
