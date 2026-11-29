/** Step c04 "Five designs side by side": the See it animation (AC12.5.14, AC12.5.15). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { CourseStep } from "@/lib/api";
import { courseArchitecture, courseArchitectures, courseStep, fakeApi } from "@/test/fake-api";
import { userEvent } from "@/test/utils";

function show(step: CourseStep, live = false) {
  const Animation = STEP_MODULES["c04"].Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

const withData = () =>
  courseStep("c04", {
    architectures: courseArchitectures({
      models: [
        courseArchitecture({
          id: "EleutherAI/pythia-31m",
          layers: 6,
          kv_heads: 4,
          heads: 4,
          attention: "multi-head",
          mlp_matrices: 2,
          bf16_gb: 0.06,
          int4_gb: 0.02,
        }),
        courseArchitecture({ id: "Qwen/Qwen3-0.6B-Base", layers: 28, bf16_gb: 1.19 }),
        courseArchitecture({
          id: "Qwen/Qwen3-1.7B-Base",
          layers: 28,
          width: 2048,
          bf16_gb: 3.41,
          int4_gb: 0.85,
          weights_total: 1720574976,
        }),
      ],
    }),
  });

describe("AC12.5.14 c04 animation", () => {
  it("AC12.5.14 with real data it shows the models' own numbers", () => {
    const { container } = show(withData());
    const root = container.querySelector('[data-anim="c04"]') as HTMLElement;
    expect(root.textContent).toContain("Qwen3-1.7B");
    expect(root.textContent).toContain("1721M");
    expect(root.textContent).not.toContain("Example numbers");
    expect(root.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.14 without data it shows the example badge and example models", () => {
    const { container } = show(courseStep("c04", { architectures: null }));
    const root = container.querySelector('[data-anim="c04"]') as HTMLElement;
    expect(root.textContent).toContain("Example numbers, run the step to see yours");
    expect(root.textContent).toContain("Qwen3-0.6B");
  });

  it("AC12.5.14 every scene draws something and has no empty values", async () => {
    const user = userEvent.setup();
    const { container } = show(withData());
    const root = container.querySelector('[data-anim="c04"]') as HTMLElement;
    const tabs = root.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBeGreaterThanOrEqual(4);
    for (const tab of Array.from(tabs)) {
      await user.click(tab);
      expect(root.querySelector("svg")).not.toBeNull();
      expect(root.textContent).not.toMatch(/NaN|undefined|null|--/);
    }
  });

  it("AC12.5.14 the memory scene names the 8 GB line and the weights in GB", async () => {
    const user = userEvent.setup();
    const { container } = show(withData());
    const root = container.querySelector('[data-anim="c04"]') as HTMLElement;
    const tabs = root.querySelectorAll('[role="tab"]');
    await user.click(tabs[tabs.length - 1]);
    expect(root.textContent).toContain("8 GB");
    expect(root.textContent).toContain("3.41");
  });
});

describe("AC12.5.15 c04 live", () => {
  it("AC12.5.15 while live it shows the live badge and says the inspection is reading", () => {
    const { container } = show(withData(), true);
    const root = container.querySelector('[data-anim="c04"][data-live="true"]') as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.textContent).toMatch(/reading/i);
  });
});
