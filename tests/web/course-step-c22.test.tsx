/** c22 "Self-taught reasoning": its animation (AC12.5.14, AC12.5.15). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import { courseRun, courseStep, fakeApi, serviceStatus } from "@/test/fake-api";

function show(
  step = courseStep("c22"),
  live = false,
  status: ReturnType<typeof serviceStatus> | null = null,
) {
  const { Animation } = STEP_MODULES["c22"];
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} status={status} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const finished = courseStep("c22", {
  runs: [
    courseRun({
      run: "cotgen",
      command: "cot-generate",
      state: "finished",
      value: 0.73,
      metric: "kept_fraction",
      minutes: 9.5,
    }),
    courseRun({
      run: "selfcot",
      command: "train",
      state: "finished",
      accuracy: 0.47,
      interval_low: 0.37,
      interval_high: 0.57,
      minutes: 6.1,
    }),
  ],
});

describe("c22 animation", () => {
  it("AC12.5.14 shows the kept count and the accuracy from the data", () => {
    const { container } = show(finished);
    const text = container.textContent ?? "";
    expect(text).toContain("73");
    expect(text).toContain("47");
    expect(text).toContain("37");
    expect(text).toContain("57");
    expect(text).not.toContain("Example numbers");
    expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.14 starts with the big picture and has five scenes", () => {
    const { container } = show(finished);
    const tabs = container.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBe(5);
    expect(tabs[0].textContent).toContain("The big picture");
  });

  it("AC12.5.14 without data it shows the example badge and no empty values", () => {
    const { container } = show(courseStep("c22"));
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.15 live shows which run is going and the scoring progress", () => {
    const running = courseStep("c22", {
      runs: [
        courseRun({ run: "cotgen", command: "cot-generate", state: "finished", value: 0.7 }),
        courseRun({ run: "selfcot", command: "train", state: "running" }),
      ],
    });
    const status = serviceStatus({
      status: "RUNNING",
      run_id: "course-c22-selfcot-1",
      evaluation: { split: "dev", scored: 37, total: 100 },
    });
    const { container } = show(running, true, status);
    expect(container.querySelector('[data-anim="c22"][data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("37 of 100");
    expect(container.textContent).toContain("selfcot");
  });

  it("AC12.5.15 live while queued says the run is queued", () => {
    const queued = courseStep("c22", {
      runs: [courseRun({ run: "cotgen", command: "cot-generate", state: "queued" })],
    });
    const { container } = show(queued, true, null);
    expect(container.textContent).toMatch(/queued/i);
  });
});
