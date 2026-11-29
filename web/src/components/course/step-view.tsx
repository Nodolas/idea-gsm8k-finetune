import { useEffect, useRef, useState, type ReactNode } from "react";

import { LabRun, useLabLesson } from "@/components/course/lab-run";
import { GpuRuns } from "@/components/course/run-area";
import { StepAnimation } from "@/components/course/steps";
import {
  DesignsView,
  ReadDesigns,
  TokensView,
  WeightsView,
} from "@/components/course/inspect-views";
import { OwnWords } from "@/components/course/own-words";
import { Prose } from "@/components/course/prose";
import { Quiz } from "@/components/course/quiz";
import { ComparisonTable, MemoryTable } from "@/components/course/tables";
import { hasActiveRun, useCourseStep, type StepData } from "@/components/course/use-step";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { CourseStep, LabLesson, LabList } from "@/lib/api";
import type { PolledState } from "@/components/lab/use-polled";
import { KIND_WORDS, STEP_STATE_WORDS } from "@/lib/course";
import { cn } from "@/lib/utils";

export interface StepViewProps {
  stepId: string;
  /** Called when the step's state, run part or quiz changed, so the overview is read again. */
  onProgress(): void;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

interface LabState {
  lesson: PolledState<LabLesson>;
  list: PolledState<LabList>;
}

function RunArea({
  data,
  lab,
  onChanged,
  onDesignsStarted,
}: {
  data: StepData;
  lab: LabState;
  onChanged(): void;
  onDesignsStarted(): void;
}) {
  const { step, status } = data;
  switch (step.step.kind) {
    case "gpu":
      return (
        <GpuRuns
          stepId={step.step.id}
          runs={step.runs}
          status={status}
          notice={step.notice ?? null}
          onChanged={onChanged}
        />
      );
    case "lab":
      return <LabRun step={step} lesson={lab.lesson} list={lab.list} onChanged={onChanged} />;
    case "inspect": {
      const designs = step.architectures;
      if (designs === null)
        return <ReadDesigns stepId={step.step.id} onStarted={onDesignsStarted} />;
      if (step.step.id === "c02") return <TokensView data={designs} />;
      if (step.step.id === "c03") return <WeightsView data={designs} />;
      return <DesignsView data={designs} />;
    }
    default:
      return null;
  }
}

function Extra({ step }: { step: CourseStep }) {
  if (step.memory !== null) return <MemoryTable rows={step.memory} />;
  if (step.comparison !== null) return <ComparisonTable rows={step.comparison} />;
  return null;
}

function StepBody({
  data,
  lab,
  live,
  onChanged,
  onDesignsStarted,
  onProgress,
}: {
  data: StepData;
  lab: LabState;
  live: boolean;
  onChanged(): void;
  onDesignsStarted(): void;
  onProgress(): void;
}) {
  const { step } = data;
  const summary = step.step;
  const [revealed, setRevealed] = useState(false);
  const questionsShown = summary.kind === "read" || summary.run_done || revealed;
  const labData = lab.lesson.state === "ready" ? lab.lesson.data : null;

  return (
    <div
      data-step-layout
      className="flex min-w-0 flex-col gap-6 xl:grid xl:grid-cols-[minmax(0,75ch)_minmax(0,1fr)] xl:grid-rows-[auto_1fr] xl:gap-x-10"
    >
      <div className="min-w-0 xl:col-start-1 xl:row-start-1">
        <Section title="Why this step">
          <Prose text={step.why} />
        </Section>
      </div>
      <section aria-label="See it" className="min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1">
        <div className="flex flex-col gap-2 xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto">
          <h3 className="text-lg font-semibold">See it</h3>
          <StepAnimation step={step} lab={labData} live={live} status={data.status} />
        </div>
      </section>
      <div className="flex min-w-0 flex-col gap-6 xl:col-start-1 xl:row-start-2">
        <Prose text={step.body} />
        <Extra step={step} />
        {summary.kind !== "read" ? (
          <Section title="What this step runs">
            <RunArea
              data={data}
              lab={lab}
              onChanged={onChanged}
              onDesignsStarted={onDesignsStarted}
            />
          </Section>
        ) : null}
        <Section title="Check what you learned">
          {questionsShown ? (
            <Quiz
              stepId={summary.id}
              questions={step.questions}
              passed={summary.quiz_passed}
              onSubmitted={() => {
                onChanged();
                onProgress();
              }}
            />
          ) : (
            <div className="flex flex-col items-start gap-2">
              <p className="max-w-[75ch] text-sm text-ink-muted">
                The questions open once this step's run part is done. You can also answer them now.
              </p>
              <Button variant="outline" onClick={() => setRevealed(true)}>
                I have read this, show the questions
              </Button>
            </div>
          )}
        </Section>
        <Section title="In your own words">
          <OwnWords
            stepId={summary.id}
            prompt={step.own_words_prompt}
            saved={step.own_words}
            modelAnswer={step.model_answer}
          />
        </Section>
      </div>
    </div>
  );
}

/** The step's progress marks; a change tells the page to read the overview again. */
function useProgressSignal(step: CourseStep | null, onProgress: () => void): void {
  const mark = step ? `${step.step.state}|${step.step.run_done}|${step.step.quiz_passed}` : null;
  const last = useRef<string | null>(null);
  const callback = useRef(onProgress);
  useEffect(() => {
    callback.current = onProgress;
  });
  useEffect(() => {
    if (mark === null) return;
    if (last.current !== null && last.current !== mark) callback.current();
    last.current = mark;
  }, [mark]);
}

/** One shown step (AC12.5.3): why, body, what it runs, the questions and own words. */
export function StepView({ stepId, onProgress }: StepViewProps) {
  const [tick, setTick] = useState(0);
  const [watchDesigns, setWatchDesigns] = useState(false);
  const loaded = useCourseStep(stepId, tick, watchDesigns);
  const step = loaded.state === "ready" ? loaded.data.step : null;
  useProgressSignal(step, onProgress);
  const lessonId = step?.step.kind === "lab" ? (step.lesson?.id ?? null) : null;
  const [labTick, setLabTick] = useState(0);
  const lab = useLabLesson(lessonId, labTick);
  const labState = lab.lesson.state === "ready" ? lab.lesson.data.status.state : null;
  const lastLabState = useRef<string | null>(null);
  useEffect(() => {
    // A lab run that ends changes the step's run part: read the step again.
    if (labState === null) return;
    if (lastLabState.current === "running" && labState !== "running") setTick((t) => t + 1);
    lastLabState.current = labState;
  }, [labState]);

  if (loaded.state === "loading") {
    return (
      <div className="flex flex-col gap-2" aria-busy="true">
        <p className="text-ink-muted">Reading the step…</p>
        <Skeleton className="h-8 w-full bg-panel" />
      </div>
    );
  }
  if (loaded.state === "error") {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="max-w-[75ch] text-sm text-danger">
          {loaded.error.message}
        </p>
        <Button variant="outline" size="sm" onClick={() => setTick((t) => t + 1)}>
          Try again
        </Button>
      </div>
    );
  }

  const { step: shown } = loaded.data;
  const summary = shown.step;
  const reload = () => {
    setTick((t) => t + 1);
    setLabTick((t) => t + 1);
  };
  const live = hasActiveRun(shown) || labState === "running";
  return (
    <article data-step={summary.id} className="flex min-w-0 flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="label-caps text-ink-muted">{shown.part_title}</p>
        <h2 className="text-[22px] font-semibold">{`Step ${summary.number} · ${summary.title}`}</h2>
        <p className="num flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <span className={cn(summary.state === "done" && "text-ok")}>
            {STEP_STATE_WORDS[summary.state]}
          </span>
          <span aria-hidden="true">·</span>
          <span>{KIND_WORDS[summary.kind]}</span>
          {hasActiveRun(shown) ? (
            <>
              <span aria-hidden="true">·</span>
              <span>Updating every 3 seconds</span>
            </>
          ) : labState === "running" ? (
            <>
              <span aria-hidden="true">·</span>
              <span>Lesson running, updating every 2 seconds</span>
            </>
          ) : null}
        </p>
      </header>
      <StepBody
        data={loaded.data}
        lab={lab}
        live={live}
        onChanged={reload}
        onDesignsStarted={() => {
          setWatchDesigns(true);
          reload();
        }}
        onProgress={onProgress}
      />
    </article>
  );
}
