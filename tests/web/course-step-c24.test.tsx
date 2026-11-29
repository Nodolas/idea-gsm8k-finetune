/** c24 "What moved the score, and noise": its animation (AC12.5.14, AC12.5.15). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import { courseStep, fakeApi } from "@/test/fake-api";

function show(step = courseStep("c24"), live = false) {
  const { Animation } = STEP_MODULES["c24"];
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} status={null} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const row = (run: string, accuracy: number, gain: number | null, noise: string | null) => ({
  step: "c01",
  run,
  attempt_id: `${run}-1`,
  model: "Qwen/Qwen3-0.6B-Base",
  method: run === "base-06" ? "base" : "sft",
  accuracy,
  interval_low: accuracy - 0.1,
  interval_high: accuracy + 0.1,
  gain_pts: gain,
  noise,
  minutes: 3.5,
});

const withData = courseStep("c24", {
  comparison: [
    row("base-06", 0.53, null, null),
    row("sft-win", 0.77, 24, "outside noise"),
    row("sft-lose", 0.5, -3, "within noise"),
  ],
});

describe("c24 animation", () => {
  it("AC12.5.14 shows the runs' accuracies, intervals and gains from the data", () => {
    const { container } = show(withData);
    const text = container.textContent ?? "";
    expect(text).toContain("77");
    expect(text).toContain("67");
    expect(text).toContain("87");
    expect(text).toContain("24");
    expect(text).not.toContain("Example numbers");
    expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.14 starts with the big picture and has four scenes", () => {
    const { container } = show(withData);
    const tabs = container.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBe(4);
    expect(tabs[0].textContent).toContain("The big picture");
  });

  it("AC12.5.14 without a comparison it shows the example badge", () => {
    const { container } = show(courseStep("c24", { comparison: [] }));
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.15 live puts data-live and shows how many runs are compared", () => {
    const { container } = show(withData, true);
    expect(container.querySelector('[data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("3 runs");
  });
});
