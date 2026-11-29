/** c19 "Memory budget" animation (AC12.5.14, AC12.5.15). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import { courseStep, fakeApi } from "@/test/fake-api";

function renderIt(memory: boolean, live = false) {
  const base = courseStep("c19");
  const step = memory
    ? {
        ...base,
        memory: (base.memory ?? []).map((row, i) => ({
          ...row,
          full_gb: 9.5 + i * 7.25,
          lora_gb: 1.4 + i,
          qlora_gb: 0.5 + i,
          full_fits: false,
          lora_fits: true,
          qlora_fits: true,
        })),
      }
    : base;
  const Animation = STEP_MODULES["c19"].Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c19 animation", () => {
  it("AC12.5.14 shows the memory table's numbers and the 8 GB line", () => {
    const { container } = renderIt(true);
    const root = container.querySelector('[data-anim="c19"]');
    expect(root).not.toBeNull();
    expect(root?.textContent).toContain("9.5");
    expect(root?.textContent).toContain("8 GB");
    expect(root?.textContent).not.toMatch(/NaN|undefined|null/);
    expect(root?.textContent).not.toContain("Example numbers");
  });

  it("AC12.5.14 falls back to example numbers when the table is empty", () => {
    const { container } = renderIt(false);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.15 marks the stage live when a run is going", () => {
    const { container } = renderIt(true, true);
    expect(container.querySelector('[data-anim="c19"]')?.getAttribute("data-live")).toBe("true");
    expect(container.textContent).toContain("Live");
  });
});
