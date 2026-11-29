/** batch-14 c20: the LoRA or QLoRA animation (AC12.5.14, AC12.5.15). */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { Status } from "@/lib/api";
import { courseRun, courseStep, fakeApi } from "@/test/fake-api";

const Animation = STEP_MODULES["c20"].Animation;

function draw(runs: ReturnType<typeof courseRun>[], live = false, status: Status | null = null) {
  const step = { ...courseStep("c20"), runs };
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} status={status} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const finished = [
  courseRun({
    run: "lora",
    command: "train",
    state: "finished",
    accuracy: 0.54,
    interval_low: 0.44,
    interval_high: 0.64,
    minutes: 12.5,
  }),
  courseRun({
    run: "qlora",
    command: "train",
    state: "finished",
    accuracy: 0.52,
    interval_low: 0.42,
    interval_high: 0.62,
    minutes: 18.7,
  }),
];

describe("AC12.5.14 c20 animation", () => {
  it("AC12.5.14 shows the numbers of the finished runs", () => {
    const { container } = draw(finished);
    expect(container.querySelector("[data-anim='c20']")).not.toBeNull();
    expect(container.textContent).toContain("54%");
    expect(container.textContent).toContain("52%");
    expect(container.textContent).toContain("18.7");
    expect(container.textContent).not.toContain("Example numbers");
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.14 starts with the big picture and has 3 scenes", () => {
    draw(finished);
    expect(screen.getAllByRole("tab").length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByRole("tab")[0].textContent).toContain("The big picture");
  });

  it("AC12.5.14 without run data it shows the example badge", () => {
    draw([
      courseRun({ run: "lora", command: "train" }),
      courseRun({ run: "qlora", command: "train" }),
    ]);
    expect(screen.getByText(/Example numbers, run the step to see yours/)).toBeTruthy();
  });
});

describe("AC12.5.15 c20 live", () => {
  it("AC12.5.15 live puts data-live and the scoring progress in text", () => {
    const status = {
      status: "RUNNING",
      run_id: "course-c20-qlora-1",
      reason: null,
      log_tail: [],
      started_at: null,
      last_run: null,
      evaluation: { split: "dev", scored: 37, total: 100 },
    } as Status;
    const { container } = draw(
      [finished[0], courseRun({ run: "qlora", command: "train", state: "running" })],
      true,
      status,
    );
    expect(container.querySelector("[data-live='true']")).not.toBeNull();
    expect(container.textContent).toContain("37");
    expect(container.textContent).toContain("100");
  });
});
