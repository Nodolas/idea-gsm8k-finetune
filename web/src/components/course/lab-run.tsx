import { Link } from "react-router";

import { Answers } from "@/components/lab/answers";
import { Guess } from "@/components/lab/guess";
import { LabChart } from "@/components/lab/lab-chart";
import { ResultsTable } from "@/components/lab/results-table";
import { RunPanel } from "@/components/lab/run-panel";
import { usePolled, type PolledState } from "@/components/lab/use-polled";
import type { CourseStep, LabLesson, LabList } from "@/lib/api";
import { useApi } from "@/lib/api-context";
import { LESSON_STATE_WORDS } from "@/lib/course";
import { verdicts } from "@/lib/lab-verdicts";

/** Reads a lab lesson and the lab list, every 2 s while a lab run is going (AC12.5.15, AC12.5.16). */
export function useLabLesson(
  lessonId: string | null,
  tick: number,
): { lesson: PolledState<LabLesson>; list: PolledState<LabList> } {
  const api = useApi();
  const lesson = usePolled<LabLesson>(
    () => (lessonId ? api.getLabLesson(lessonId) : Promise.reject(new Error("No lesson"))),
    (d) => d.status.state === "running",
    `lesson-${lessonId ?? "none"}`,
    tick,
  );
  const list = usePolled<LabList>(
    () => (lessonId ? api.getLab() : Promise.reject(new Error("No lesson"))),
    (d) => d.active !== null,
    `lab-${lessonId ?? "none"}`,
    tick,
  );
  return { lesson, list };
}

export interface LabRunProps {
  step: CourseStep;
  lesson: PolledState<LabLesson>;
  list: PolledState<LabList>;
  onChanged(): void;
}

/**
 * A lab step's run area (AC12.5.6, AC12.5.16): the lesson's guess, run and stop, the loss charts,
 * the results table, "What happened", the answers before and after, and the link to the Lab page.
 */
export function LabRun({ step, lesson, list, onChanged }: LabRunProps) {
  const ref = step.lesson;
  if (ref === null) return <p className="text-ink-muted">This step has no lab lesson.</p>;
  const data = lesson.state === "ready" ? lesson.data : null;
  const listData = list.state === "ready" ? list.data : null;
  const info = data?.lesson ?? listData?.lessons.find((l) => l.id === ref.id) ?? null;
  const state =
    ref.state === "running" || data?.status.state === "running"
      ? "running"
      : (data?.status.state ?? ref.state);
  const finished = state === "finished";
  const active = listData?.active ?? null;
  const running = state === "running" || active === ref.id;
  const other =
    active !== null && active !== ref.id
      ? (listData?.lessons.find((l) => l.id === active) ?? null)
      : null;
  const results = data?.results ?? [];
  const hasLines = results.some((r) => r.lines.length > 0);
  const hasSummary = results.some((r) => r.summary !== null);
  const happened = finished ? verdicts(ref.id, results) : [];

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex max-w-[75ch] flex-col gap-2 rounded-sm border-[0.5px] border-hairline bg-panel p-3">
        <p className="text-ink">{`Lesson ${ref.number} · ${ref.title}`}</p>
        <p className="text-ink-muted">{ref.question}</p>
        <p className="num text-xs text-ink-muted">
          {`State: ${LESSON_STATE_WORDS[state] ?? state}`}
        </p>
        {info ? (
          <ul className="flex flex-col gap-1 text-sm">
            {info.variants.map((v) => (
              <li key={v.name}>
                <span className="text-ink">{v.label}</span>
                <span className="text-ink-muted">{` · ${v.changes}`}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <Link
          to={{ pathname: "/lab", search: `?lesson=${ref.id}` }}
          className="self-start rounded-sm text-orange underline"
        >
          {`Open lesson ${ref.number} in the Lab`}
        </Link>
      </div>

      {info ? (
        <div className="max-w-[75ch]">
          <Guess
            key={`${ref.id}-${finished}`}
            lesson={info}
            finished={finished}
            results={results}
          />
        </div>
      ) : null}

      {info ? (
        <RunPanel lesson={info} data={data} running={running} other={other} onChanged={onChanged} />
      ) : null}

      {hasLines ? (
        <div className="grid gap-6 2xl:grid-cols-2">
          <LabChart kind="train-loss" title="Training loss" results={results} />
          <LabChart kind="dev-loss" title="Dev loss" results={results} />
        </div>
      ) : null}

      {hasSummary ? <ResultsTable lessonId={ref.id} results={results} /> : null}

      {happened.length > 0 ? (
        <section className="flex max-w-[75ch] flex-col gap-2">
          <h4 className="font-semibold">What happened</h4>
          <ul className="list-disc pl-5 text-sm text-ink">
            {happened.map((sentence) => (
              <li key={sentence}>{sentence}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {finished ? <Answers key={ref.id} lessonId={ref.id} results={results} /> : null}
    </div>
  );
}
