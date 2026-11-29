/** c06: the model-choice funnel animation (AC12.5.14, AC12.5.15). */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import { Q17, courseArchitecture, courseArchitectures, courseStep, fakeApi } from "@/test/fake-api";

function renderC06(withData: boolean, live = false) {
  const Animation = STEP_MODULES["c06"].Animation;
  const architectures = withData
    ? courseArchitectures({
        models: courseArchitectures().models.map((m) =>
          m.id === Q17 ? courseArchitecture({ id: Q17, bf16_gb: 3.37 }) : m,
        ),
      })
    : null;
  const step = courseStep("c06", { architectures });
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("AC12.5.14 c06 animation", () => {
  it("AC12.5.14 shows a number from the architectures data and names Llama and Gemma", () => {
    const { container } = renderC06(true);
    const root = container.querySelector('[data-anim="c06"]');
    const text = root?.textContent ?? "";
    expect(text).toContain("3.4 GB");
    expect(text).toMatch(/Llama/);
    expect(text).toMatch(/Gemma/);
    expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it("AC12.5.14 without data it shows the example badge", () => {
    const { container } = renderC06(false);
    expect(container.textContent).toContain("Example numbers, run the step to see yours");
  });
});

describe("AC12.5.15 c06 live", () => {
  it("AC12.5.15 live puts data-live and still shows the chosen model's numbers", () => {
    const { container } = renderC06(true, true);
    const root = container.querySelector('[data-anim="c06"][data-live="true"]');
    expect(root).not.toBeNull();
    expect(root?.textContent).toContain("79.0%");
  });
});
