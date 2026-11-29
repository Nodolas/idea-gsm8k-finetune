/**
 * The animation kit every step's "See it" animation is built from (AC12.5.14, AC12.5.15).
 *
 * `AnimStage` gives a step its frame: scene tabs from the big picture to the detail, play / pause /
 * replay, an auto-advancing clock, a still final frame under reduced motion, the caption of the
 * scene as text, and the live and example badges. The step draws its picture as a function of the
 * scene index and the scene's progress `t` (0 → 1), usually in SVG with the colour tokens below.
 *
 * Colours (CSS variables, light and dark): `C.ink`, `C.muted`, `C.hair`, `C.panel`, `C.accent`
 * (orange: the item the step teaches), `C.ok`, `C.danger`, `C.grid`; Tailwind classes `text-orange`,
 * `bg-panel`, `border-hairline`, `text-ok`, `text-danger` match them.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { LabLesson, LabMetricsLine, LabVariantResult } from "@/lib/api";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

export const C = {
  ink: "var(--ink)",
  muted: "var(--ink-muted)",
  hair: "var(--hairline)",
  panel: "var(--panel)",
  bg: "var(--bg)",
  grid: "var(--grid)",
  accent: "var(--accent-orange)",
  ok: "var(--ok)",
  danger: "var(--danger)",
} as const;

/** A categorical palette for several series (variants, models); index 0 is the accent. */
export const SERIES = [
  "var(--accent-orange)",
  "#3b82f6",
  "#10b981",
  "#a855f7",
  "#eab308",
  "#ec4899",
  "#14b8a6",
  "#64748b",
] as const;

export interface Scene {
  /** Short tab title, e.g. "The big picture". */
  title: string;
  /** One or two sentences that say in words what the scene shows (also read by screen readers). */
  caption: string;
  /** How long the scene plays before the next one starts, in ms (default 6000). */
  ms?: number;
}

export interface StageContext {
  scene: number;
  /** Progress through the current scene, 0 → 1 (1 while paused at the end or under reduced motion). */
  t: number;
  playing: boolean;
  reduced: boolean;
}

export interface AnimStageProps {
  stepId: string;
  /** What the animation is about, shown above it. */
  title: string;
  scenes: Scene[];
  /** A run of the step is going: show the live badge and keep the clock looping on the live scene. */
  live?: boolean;
  /** The scene to open while live (default: the last). */
  liveScene?: number;
  /** The numbers shown are examples (no run data yet): shows the example badge. */
  example?: boolean;
  /** Height of the drawing area in px (default 360). */
  height?: number;
  children(ctx: StageContext): ReactNode;
  /** Text under the drawing: the facts of the picture in words (numbers included). */
  facts?: ReactNode;
}

/**
 * A clock that runs from 0 to 1 over `ms` while `playing`, restarting at 0 when `key` changes and
 * calling `onEnd` once when it reaches 1. Paused, it holds where it is.
 */
export function useClock(playing: boolean, ms: number, key: string, onEnd?: () => void): number {
  const [clock, setClock] = useState({ key, elapsed: 0 });
  let elapsed = clock.elapsed;
  if (clock.key !== key) {
    setClock({ key, elapsed: 0 });
    elapsed = 0;
  }
  const endRef = useRef(onEnd);
  useEffect(() => {
    endRef.current = onEnd;
  });
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setClock((c) =>
        c.elapsed >= ms ? c : { key: c.key, elapsed: Math.min(ms, c.elapsed + 40) },
      );
    }, 40);
    return () => clearInterval(timer);
  }, [playing, ms, key]);
  useEffect(() => {
    if (playing && elapsed >= ms) endRef.current?.();
  }, [playing, elapsed, ms]);
  return Math.min(1, elapsed / ms);
}

export function AnimStage({
  stepId,
  title,
  scenes,
  live = false,
  liveScene,
  example = false,
  height = 360,
  children,
  facts,
}: AnimStageProps) {
  const reduced = usePrefersReducedMotion();
  const liveIndex = Math.min(liveScene ?? scenes.length - 1, scenes.length - 1);
  const [chosen, setChosen] = useState<number | null>(null);
  const [auto, setAuto] = useState(0);
  const [pressed, setPressed] = useState<boolean | null>(null);
  const [round, setRound] = useState(0);
  const scene = Math.min(chosen ?? (live ? liveIndex : auto), scenes.length - 1);
  const playing = pressed ?? !reduced;
  const current = scenes[scene] ?? { title: "", caption: "" };

  const clock = useClock(playing, current.ms ?? 6000, `${scene}-${round}`, () => {
    if (live && chosen === null) {
      setRound((r) => r + 1);
      return;
    }
    if (scene + 1 < scenes.length) {
      if (chosen !== null) setChosen(scene + 1);
      else setAuto(scene + 1);
    } else {
      setPressed(false);
    }
  });
  const t = reduced && pressed === null ? 1 : clock;

  const choose = (index: number) => {
    setChosen(index);
    setRound((r) => r + 1);
    if (!reduced) setPressed(true);
  };

  return (
    <div
      data-anim={stepId}
      data-live={live ? "true" : undefined}
      className="flex min-w-0 flex-col gap-3 rounded-sm border-[0.5px] border-hairline bg-panel p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium text-ink">{title}</p>
        <div className="flex flex-wrap items-center gap-2">
          {live ? (
            <span className="num inline-flex items-center gap-1 rounded-sm border-[0.5px] border-orange px-1.5 py-0.5 text-xs text-orange">
              <span
                aria-hidden="true"
                className="inline-block size-1.5 animate-pulse rounded-full bg-orange"
              />
              Live: the run is going
            </span>
          ) : null}
          {example ? (
            <span className="num rounded-sm border-[0.5px] border-hairline px-1.5 py-0.5 text-xs text-ink-muted">
              Example numbers, run the step to see yours
            </span>
          ) : null}
        </div>
      </div>
      <div role="tablist" aria-label="Scenes" className="flex flex-wrap gap-1">
        {scenes.map((s, i) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            aria-selected={i === scene}
            onClick={() => choose(i)}
            className={cn(
              "num rounded-sm border-[0.5px] px-2 py-1 text-xs",
              i === scene
                ? "border-orange text-ink"
                : "border-hairline text-ink-muted hover:text-ink",
            )}
          >
            {`${i + 1} · ${s.title}`}
          </button>
        ))}
      </div>
      <div
        className="relative w-full overflow-hidden rounded-sm bg-background"
        style={{ height }}
        aria-hidden="true"
      >
        {children({ scene, t, playing, reduced })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label={playing ? "Pause animation" : "Play animation"}
          onClick={() => setPressed(!playing)}
          className="num rounded-sm border-[0.5px] border-hairline px-2 py-1 text-xs text-ink hover:border-orange"
        >
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          aria-label="Replay from the big picture"
          onClick={() => {
            setChosen(null);
            setAuto(0);
            setRound((r) => r + 1);
            setPressed(true);
          }}
          className="num rounded-sm border-[0.5px] border-hairline px-2 py-1 text-xs text-ink hover:border-orange"
        >
          Replay
        </button>
        <div
          className="h-1 min-w-24 flex-1 overflow-hidden rounded-full bg-background"
          aria-hidden="true"
        >
          <div className="h-full bg-orange" style={{ width: `${Math.round(t * 100)}%` }} />
        </div>
      </div>
      <p className="max-w-[75ch] text-sm text-ink" aria-live="polite">
        <span className="font-medium">{`${current.title}: `}</span>
        {current.caption}
      </p>
      {facts ? <div className="max-w-[75ch] text-sm text-ink-muted">{facts}</div> : null}
    </div>
  );
}

// ------------------------------------------------------------------ small helpers for drawings

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
/** Ease in-out (cubic). */
export const ease = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
/** Progress of a sub-span [a, b] of the scene clock, 0 → 1. */
export const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/** 0.5312 → "53%"; null → the fallback. */
export function pct(value: number | null | undefined, digits = 0, fallback = "–"): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return fallback;
  return `${(value * 100).toFixed(digits)}%`;
}

/** A number to `digits` decimals; null → the fallback. */
export function num(value: number | null | undefined, digits = 2, fallback = "–"): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return fallback;
  return value.toFixed(digits);
}

/** An SVG polyline `points` string for values on a [0..w] × [0..h] box (y grows down). */
export function linePoints(
  values: Array<{ x: number; y: number }>,
  box: { w: number; h: number; xMax: number; yMin: number; yMax: number; pad?: number },
): string {
  const pad = box.pad ?? 0;
  const span = box.yMax - box.yMin || 1;
  return values
    .map(({ x, y }) => {
      const px = pad + (x / (box.xMax || 1)) * (box.w - 2 * pad);
      const py = pad + (1 - (y - box.yMin) / span) * (box.h - 2 * pad);
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(" ");
}

// ------------------------------------------------------------------ lab data helpers

export interface LabLive {
  running: boolean;
  finished: boolean;
  /** The variant being trained (running) or null. */
  variant: string | null;
  /** The latest step and the total of the running variant. */
  step: number;
  total: number;
  /** The newest training loss of the running variant. */
  loss: number | null;
}

/** Where a lab lesson's run is (from `GET /lab/{lesson}`). */
export function labLive(lab: LabLesson | null): LabLive {
  const running = lab?.status.state === "running";
  const finished = lab?.status.state === "finished";
  const variant = lab?.status.variant ?? null;
  const lines = lab?.results.find((r) => r.name === variant)?.lines ?? [];
  const last = lines.reduce<LabMetricsLine | null>(
    (a, l) => (a === null || l.step >= a.step ? l : a),
    null,
  );
  const lastLoss = [...lines].reverse().find((l) => l.loss !== null)?.loss ?? null;
  return {
    running,
    finished,
    variant,
    step: last?.step ?? 0,
    total: last?.total_steps ?? 0,
    loss: lastLoss,
  };
}

/** A variant's training-loss and dev-loss series (x = step). */
export function lossSeries(result: LabVariantResult): {
  train: Array<{ x: number; y: number }>;
  dev: Array<{ x: number; y: number }>;
} {
  const train: Array<{ x: number; y: number }> = [];
  const dev: Array<{ x: number; y: number }> = [];
  for (const line of result.lines) {
    if (line.loss !== null && Number.isFinite(line.loss))
      train.push({ x: line.step, y: line.loss });
    if (line.dev_loss !== null && Number.isFinite(line.dev_loss))
      dev.push({ x: line.step, y: line.dev_loss });
  }
  return { train, dev };
}

/** True when every variant of the lesson has a summary (the lesson finished). */
export function allEnded(results: LabVariantResult[]): boolean {
  return results.length > 0 && results.every((r) => r.summary !== null);
}

/** The example badge's text, for animations that say it in their facts too. */
export const EXAMPLE_NOTE = "Example numbers, run the step to see yours";
