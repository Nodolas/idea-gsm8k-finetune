/** AC12.5.14, AC12.5.15: step c03's animation ("Inside a decoder-only transformer"). */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import { courseArchitectures, courseStep, fakeApi } from "@/test/fake-api";

function renderAnim(withData: boolean, live = false) {
  const step = courseStep("c03", {
    architectures: withData ? courseArchitectures() : null,
  });
  const Animation = STEP_MODULES["c03"].Animation;
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} status={null} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("c03 animation", () => {
  it("AC12.5.14 shows numbers of Qwen3-0.6B taken from the architectures data", () => {
    const { container } = renderAnim(true);
    const root = container.querySelector('[data-anim="c03"]');
    expect(root).not.toBeNull();
    expect(root?.textContent).toContain("28 blocks");
    expect(root?.textContent).toContain("155.6");
    expect(root?.textContent).toContain("264.2");
    expect(root?.textContent).toContain("16 query heads");
    expect(screen.queryByText(/Example numbers/)).toBeNull();
    expect(root?.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.14 has scenes from the big picture to where the weights are", () => {
    renderAnim(true);
    const tabs = screen.getAllByRole("tab").map((t) => t.textContent);
    expect(tabs.length).toBeGreaterThanOrEqual(3);
    expect(tabs[0]).toContain("The big picture");
    expect(tabs[tabs.length - 1]).toContain("Where the weights are");
  });

  it("AC12.5.14 without data shows the example badge", () => {
    const { container } = renderAnim(false);
    expect(screen.getByText(/Example numbers, run the step to see yours/)).toBeTruthy();
    expect(container.textContent).not.toMatch(/NaN|undefined|null/);
  });

  it("AC12.5.15 while live it says the run is going and opens on the live scene", () => {
    const { container } = renderAnim(true, true);
    expect(container.querySelector('[data-anim="c03"][data-live="true"]')).not.toBeNull();
    expect(screen.getByText(/Live: the run is going/)).toBeTruthy();
  });
});
