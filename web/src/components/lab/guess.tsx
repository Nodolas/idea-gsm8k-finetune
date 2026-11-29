import { useState } from "react";

import { revealFor } from "@/components/course/steps";
import type { LabLessonInfo, LabVariantResult } from "@/lib/api";
import { cn } from "@/lib/utils";

const keyFor = (lessonId: string) => `gsm8k-lab-guess-${lessonId}`;

/** The guess kept in this browser; every storage access may throw, and then there is none. */
export function readGuess(lessonId: string): string | null {
  try {
    return window.localStorage.getItem(keyFor(lessonId));
  } catch {
    return null;
  }
}

function writeGuess(lessonId: string, option: string): void {
  try {
    window.localStorage.setItem(keyFor(lessonId), option);
  } catch {
    // storage unavailable: the guess lives on this page only
  }
}

export interface GuessProps {
  lesson: LabLessonInfo;
  finished: boolean;
  /** The lesson's variant results, for "What actually happened" once it is finished. */
  results?: LabVariantResult[];
}

/**
 * "Your guess" with the lesson's three options, choosable before, during and after a run; once the
 * lesson is finished it also reads "You guessed: ..." and "What actually happened": the option the
 * results support and why, from the course step that teaches the lesson (AC11.4.3, AC12.5.16).
 */
export function Guess({ lesson, finished, results = [] }: GuessProps) {
  const [guess, setGuess] = useState<string | null>(() => readGuess(lesson.id));
  const valid = guess !== null && lesson.guess_options.includes(guess) ? guess : null;
  const reveal = finished ? (revealFor(lesson.id)?.(results, lesson.guess_options) ?? null) : null;

  return (
    <section className="flex flex-col gap-3">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-lg font-semibold">Your guess</legend>
        <p className="text-ink">{lesson.guess_prompt}</p>
        {lesson.guess_options.map((option) => (
          <label
            key={option}
            className={cn(
              "flex items-start gap-2 text-sm text-ink",
              reveal?.right === option && "text-ok",
            )}
          >
            <input
              type="radio"
              name={`lab-guess-${lesson.id}`}
              value={option}
              checked={valid === option}
              onChange={() => {
                setGuess(option);
                writeGuess(lesson.id, option);
              }}
              className="mt-1 accent-orange"
            />
            <span>
              {option}
              {reveal?.right === option ? (
                <span className="text-xs">{" (what happened)"}</span>
              ) : null}
            </span>
          </label>
        ))}
      </fieldset>
      {finished ? (
        <p className="text-ink">{valid ? `You guessed: ${valid}` : "No guess made"}</p>
      ) : null}
      {reveal ? (
        <div className="flex flex-col gap-1 rounded-sm border-[0.5px] border-hairline bg-panel p-3">
          <h4 className="font-semibold text-ink">What actually happened</h4>
          <p className="text-ink">
            <span className="font-medium text-ok">{reveal.right}</span>
          </p>
          <p className="text-sm text-ink">{reveal.why}</p>
          {valid ? (
            <p
              className={cn(
                "num text-sm font-medium",
                valid === reveal.right ? "text-ok" : "text-danger",
              )}
            >
              {valid === reveal.right
                ? "Your guess matches what the run showed."
                : "Your guess differs from what the run showed; the reason above says why."}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
