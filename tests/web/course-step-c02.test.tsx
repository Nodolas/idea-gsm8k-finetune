import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { CourseArchitectures } from "@/lib/api";
import { courseArchitecture, courseArchitectures, courseStep, fakeApi } from "@/test/fake-api";
import { userEvent } from "@/test/utils";

const TEXT =
  "In 2024 Mrs. Natalia sold 1,234,567 clips for $18.75 each: unbelievably 3.14159 times more!";

function renderC02(architectures: CourseArchitectures | null, live = false) {
  const Animation = STEP_MODULES["c02"].Animation;
  const step = courseStep("c02", { architectures });
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <Animation step={step} lab={null} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

function withContrast(): CourseArchitectures {
  const base = courseArchitectures();
  return {
    ...base,
    contrast_text: TEXT,
    models: base.models.map((m, i) =>
      courseArchitecture({
        ...m,
        problem_tokens: 111 + i,
        prompt_tokens: 987 + i,
        contrast_tokens:
          i === 0 ? ["In", " 2024", " Mrs", ".", " Nat"] : ["In", " ", "2", "0", "2", "4"],
      }),
    ),
  };
}

describe("AC12.5.14 c02 tokens animation", () => {
  it("AC12.5.14 shows numbers from the real data in its facts", () => {
    const { container } = renderC02(withContrast());
    const root = container.querySelector('[data-anim="c02"]') as HTMLElement;
    expect(root.textContent).toContain("987");
    expect(root.textContent).toContain("111");
    expect(root.textContent).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
    expect(root.textContent).not.toContain("Example numbers");
  });

  it("AC12.5.14 has four scenes from the big picture to the prompt cost", () => {
    const { container } = renderC02(withContrast());
    const tabs = container.querySelectorAll('[role="tab"]');
    expect(tabs).toHaveLength(4);
    expect(tabs[0].textContent).toContain("The big picture");
  });

  it("AC12.5.14 the contrast scene draws one row per model with orange number chips", async () => {
    const { container } = renderC02(withContrast());
    await userEvent.click(container.querySelectorAll('[role="tab"]')[2]);
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg.textContent).toContain("pythia-31m");
    expect(svg.textContent).toContain("Qwen3-0.6B-Base");
    expect(svg.textContent).toContain("1,234,567");
  });

  it("AC12.5.14 without data it shows the example badge and still has numbers", () => {
    const { container } = renderC02(null);
    const root = container.querySelector('[data-anim="c02"]') as HTMLElement;
    expect(root.textContent).toContain("Example numbers, run the step to see yours");
    expect(root.textContent).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
    expect(root.textContent).toMatch(/\d{3}/);
  });
});

describe("AC12.5.18 the contrast tokens", () => {
  it("AC12.5.18 an older file without contrast tokens says to read the model designs again", () => {
    const old = courseArchitectures();
    const { container } = renderC02(old);
    expect(container.textContent).toContain(
      "Read the model designs again to see each model's own tokens",
    );
  });

  it("AC12.5.18 a file with contrast tokens does not show that notice", () => {
    const { container } = renderC02(withContrast());
    expect(container.textContent).not.toContain("Read the model designs again");
  });
});

describe("AC12.5.15 c02 live", () => {
  it("AC12.5.15 marks live and shows the reading progress in text", () => {
    const { container } = renderC02(null, true);
    expect(container.querySelector('[data-anim="c02"][data-live="true"]')).not.toBeNull();
    expect(container.textContent).toContain("reading the tokenizers now");
  });
});
