/**
 * batch-14 (u12-learning-course, u11-finetune-lab): the course frame every step shares.
 * "See it" with one animation per step (AC12.5.14) and its live state (AC12.5.15), lab lessons run
 * from the course step and the guess reveal (AC12.5.16, AC11.4.3), answers after a run
 * (AC12.5.17), big-picture headings in the body (AC12.5.18) and the full-width layout (AC12.5.19).
 *
 * Hooks: the panel is a `<section aria-label="See it">`; each step's animation root carries
 * `data-anim="<step id>"`; while live it carries `data-live="true"`; the layout grid carries
 * `data-step-layout`, the step list's container `data-step-list`.
 */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { StepAnimation } from "@/components/course/steps";
import { STEP_MODULES } from "@/components/course/steps";
import { ApiProvider } from "@/lib/api-context";
import type { LabLesson } from "@/lib/api";
import {
  COURSE_STEPS,
  courseOverview,
  courseStep,
  courseRun,
  fakeApi,
  labLesson,
  labList,
  labSummary,
  LAB_LESSONS,
} from "@/test/fake-api";
import { renderPage, screen, userEvent, waitFor, within } from "@/test/utils";

const IDS = COURSE_STEPS.map((s) => s.id);

function finishedLesson(lessonId: string): LabLesson {
  const base = labLesson(lessonId);
  return {
    ...base,
    lesson: { ...base.lesson, state: "finished" },
    status: { ...base.status, state: "finished", done: base.results.map((r) => r.name) },
    results: base.results.map((r, i) => ({
      ...r,
      lines: [
        {
          v: 1,
          step: 0,
          total_steps: 10,
          loss: null,
          learning_rate: null,
          grad_norm: null,
          elapsed_s: 0,
          dev_loss: 3 - i * 0.1,
        },
        {
          v: 1,
          step: 5,
          total_steps: 10,
          loss: 2.5 - i * 0.1,
          learning_rate: 1e-3,
          grad_norm: 1,
          elapsed_s: 1,
          dev_loss: null,
        },
        {
          v: 1,
          step: 10,
          total_steps: 10,
          loss: 2 - i * 0.1,
          learning_rate: 1e-3,
          grad_norm: 1,
          elapsed_s: 2,
          dev_loss: 2.2 - i * 0.1,
        },
      ],
      summary: labSummary({
        lesson: lessonId,
        variant: r.name,
        label: r.label,
        dev_loss_after: 2.2 - i * 0.1,
        dev_loss_best: 2.2 - i * 0.1,
        dev_loss_best_step: 10,
      }),
    })),
  };
}

function renderAnimation(stepId: string, lab: LabLesson | null, live: boolean) {
  const step = courseStep(stepId);
  return render(
    <ApiProvider api={fakeApi()}>
      <MemoryRouter>
        <StepAnimation step={step} lab={lab} live={live} />
      </MemoryRouter>
    </ApiProvider>,
  );
}

describe("AC12.5.14 one animation per step", () => {
  it("AC12.5.14 the registry has a module for each of the 24 steps", () => {
    expect(Object.keys(STEP_MODULES).sort()).toEqual([...IDS].sort());
  });

  it.each(IDS)("AC12.5.14 %s renders its own animation with text and no empty values", (id) => {
    const lessonId =
      COURSE_STEPS.find((s) => s.id === id)?.kind === "lab" ? courseStep(id).lesson?.id : null;
    const { container } = renderAnimation(id, lessonId ? labLesson(lessonId) : null, false);
    const root = container.querySelector(`[data-anim="${id}"]`);
    expect(root).not.toBeNull();
    const text = root?.textContent ?? "";
    expect(text.trim().length).toBeGreaterThan(20);
    expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b/);
  });

  it.each(IDS)("AC12.5.14 %s has play or pause and scene controls", (id) => {
    const { container } = renderAnimation(id, null, false);
    const root = container.querySelector(`[data-anim="${id}"]`) as HTMLElement;
    const buttons = within(root).getAllByRole("button");
    expect(
      buttons.some((b) => /play|pause/i.test(b.getAttribute("aria-label") ?? b.textContent ?? "")),
    ).toBe(true);
  });
});

describe("AC12.5.15 live while a run goes", () => {
  it.each(IDS.filter((id) => COURSE_STEPS.find((s) => s.id === id)?.kind === "lab"))(
    "AC12.5.15 %s shows the live state while its lesson runs",
    (id) => {
      const lessonId = courseStep(id).lesson?.id ?? "l01";
      const base = finishedLesson(lessonId);
      const running: LabLesson = {
        ...base,
        status: { ...base.status, state: "running", variant: base.results[0].name, done: [] },
      };
      const { container } = renderAnimation(id, running, true);
      expect(container.querySelector(`[data-anim="${id}"][data-live="true"]`)).not.toBeNull();
    },
  );
});

describe("AC12.5.16 and AC11.4.3 lab lessons in the course and the guess reveal", () => {
  it.each(IDS.filter((id) => COURSE_STEPS.find((s) => s.id === id)?.kind === "lab"))(
    "AC12.5.16 %s exports guessReveal: null before the lesson finishes, an option of the lesson after",
    (id) => {
      const module = STEP_MODULES[id];
      expect(typeof module.guessReveal).toBe("function");
      const lessonId = courseStep(id).lesson?.id ?? "l01";
      expect(
        module.guessReveal?.(
          labLesson(lessonId).results,
          LAB_LESSONS.find((l) => l.id === lessonId)!.guess_options,
        ),
      ).toBeNull();
      const lesson = LAB_LESSONS.find((l) => l.id === lessonId)!;
      const reveal = module.guessReveal?.(finishedLesson(lessonId).results, lesson.guess_options);
      expect(reveal).not.toBeNull();
      expect(lesson.guess_options).toContain(reveal?.right);
      expect((reveal?.why ?? "").length).toBeGreaterThan(20);
    },
  );

  it("AC11.4.3 a finished lesson keeps the options choosable and shows 'What actually happened'", async () => {
    const api = fakeApi({
      getLab: async () => {
        const list = labList();
        return {
          ...list,
          lessons: list.lessons.map((l) =>
            l.id === "l02" ? { ...l, state: "finished" as const } : l,
          ),
        };
      },
      getLabLesson: async (lessonId: string) =>
        lessonId === "l02" ? finishedLesson("l02") : labLesson(lessonId),
    });
    const user = userEvent.setup();
    renderPage("/lab?lesson=l02", { api });
    expect(
      await screen.findByRole("heading", { name: "What actually happened" }),
    ).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    for (const radio of radios) expect(radio).toBeEnabled();
    await user.click(radios[1]);
    expect(radios[1]).toBeChecked();
  });

  it("AC12.5.16 a lab step runs its lesson from the course page", async () => {
    const api = fakeApi({
      getCourse: async () => courseOverview(),
      getCourseStep: async (stepId: string) => courseStep(stepId),
      getLab: async () => labList(),
      getLabLesson: async (lessonId: string) => labLesson(lessonId),
    });
    renderPage("/course?step=c08", { api });
    expect(await screen.findByRole("button", { name: "Run this lesson" })).toBeInTheDocument();
    expect(screen.getByText("Your guess")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open lesson 2 in the Lab" })).toBeInTheDocument();
  });
});

describe("AC12.5.17 answers after a run", () => {
  it("AC12.5.17 a gpu step whose runs ended keeps every quiz option usable", async () => {
    const done = courseStep("c01", {
      step: { ...courseStep("c01").step, run_done: true, state: "in-progress" },
      runs: [
        courseRun({
          run: "base-06",
          state: "finished",
          accuracy: 0.53,
          interval_low: 0.43,
          interval_high: 0.63,
          minutes: 2,
        }),
      ],
    });
    const api = fakeApi({
      getCourse: async () => courseOverview(),
      getCourseStep: async () => done,
    });
    const user = userEvent.setup();
    renderPage("/course?step=c01", { api });
    await screen.findByRole("heading", { name: "Check what you learned" });
    const radios = await screen.findAllByRole("radio");
    for (const radio of radios) expect(radio).toBeEnabled();
    await user.click(radios[0]);
    expect(radios[0]).toBeChecked();
  });
});

describe("AC12.5.18 big picture then detail", () => {
  it("AC12.5.18 '### ' lines in a body render as headings", async () => {
    const step = courseStep("c06", {
      body: "### The big picture\n\nPlain words.\n\n### Under the hood\n\nThe numbers.",
    });
    const api = fakeApi({
      getCourse: async () => courseOverview(),
      getCourseStep: async () => step,
    });
    renderPage("/course?step=c06", { api });
    expect(await screen.findByRole("heading", { name: "The big picture" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Under the hood" })).toBeInTheDocument();
    expect(screen.queryByText(/###/)).toBeNull();
  });
});

describe("AC12.5.19 the page uses the full width and scrolls", () => {
  it("AC12.5.19 the step list is sticky and scrolls on its own; the step grid has a See it column", async () => {
    const api = fakeApi({
      getCourse: async () => courseOverview(),
      getCourseStep: async (id: string) => courseStep(id),
    });
    const { container } = renderPage("/course?step=c06", { api });
    await screen.findByRole("region", { name: "See it" });
    const list = container.querySelector("[data-step-list]") as HTMLElement;
    expect(list.className).toMatch(/sticky/);
    expect(list.className).toMatch(/overflow-y-auto/);
    const layout = container.querySelector("[data-step-layout]") as HTMLElement;
    expect(layout.className).toMatch(/xl:grid-cols/);
    await waitFor(() => expect(container.querySelector('[data-anim="c06"]')).not.toBeNull());
  });
});
