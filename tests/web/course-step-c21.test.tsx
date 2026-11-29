/** c21 "Supervised fine-tune": its animation (AC12.5.14, AC12.5.15). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import { courseRun, courseStep, fakeApi, serviceStatus } from "@/test/fake-api";

function show(
  step = courseStep("c21"),
  live = false,
  status: ReturnType<typeof serviceStatus> | null = null,
) {
  const { Animation } = STEP_MODULES["c21"];
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} status={status} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const finished = courseStep("c21", {
  runs: [
    courseRun({
      run: "sft",
      command: "train",
      state: "finished",
      accuracy: 0.58,
      interval_low: 0.48,
      interval_high: 0.68,
      minutes: 6.3,
    }),
  ],
});

describe("c21 animation", () => {
  it("AC12.5.14 shows the run's accuracy, interval and minutes next to the 59.7 % base", () => {
    const { container } = show(finished);
    const text = container.textContent ?? "";
    expect(text).toContain("58");
    expect(text).toContain("48");
    expect(text).toContain("68");
    expect(text).toContain("6.3");
    expect(text).toContain("59.7");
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
    const { container } = show(courseStep("c21"));
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.15 live shows the scoring progress from the status", () => {
    const running = courseStep("c21", {
      runs: [courseRun({ run: "sft", command: "train", state: "running" })],
    });
    const status = serviceStatus({
      status: "RUNNING",
      run_id: "course-c21-sft-1",
      evaluation: { split: "dev", scored: 37, total: 100 },
    });
    const { container } = show(running, true, status);
    expect(container.querySelector('[data-anim="c21"][data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("37 of 100");
  });

  it("AC12.5.15 live while queued says the run is queued", () => {
    const queued = courseStep("c21", {
      runs: [courseRun({ run: "sft", command: "train", state: "queued" })],
    });
    const { container } = show(queued, true, null);
    expect(container.textContent).toMatch(/queued/i);
  });
});
