/**
 * Step c05's "See it" animation: the same test for five designs (AC12.5.14, AC12.5.15).
 *
 * Scenes: a race of five models to their accuracy, accuracy against model size with each run's
 * interval, the interval-overlap test ("not a finding"), and the runs' states as they land.
 * Data: `step.runs[]` (accuracy, interval, minutes, state) and `status.evaluation` while live.
 * The fifth model, Qwen3-0.6B-Base, is the c01 run (reference 53 % on 100 dev problems).
 */
import { AnimStage, C, ease, lerp, num, pct, span } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { CourseRun } from "@/lib/api";

interface Entry {
  key: string;
  label: string;
  /** Weights, in millions. */
  size: number;
  acc: number;
  lo: number;
  hi: number;
}

const META: Record<string, { label: string; size: number }> = {
  pythia: { label: "Pythia-31M", size: 31 },
  smollm2: { label: "SmolLM2-360M", size: 360 },
  qwen25: { label: "Qwen2.5-0.5B", size: 500 },
  "qwen3-17": { label: "Qwen3-1.7B", size: 1700 },
};
const ORDER = ["pythia", "smollm2", "qwen25", "qwen3-17"];
const N = 100;

/** The 95 % Wilson interval of a share `p` out of `n` problems. */
function wilson(p: number, n = N): [number, number] {
  const z = 1.96;
  const d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n);
  const m = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (c - m) / d), Math.min(1, (c + m) / d)];
}

function entry(
  key: string,
  label: string,
  size: number,
  acc: number,
  lo?: number | null,
  hi?: number | null,
): Entry {
  const [wl, wh] = wilson(acc);
  return { key, label, size, acc, lo: lo ?? wl, hi: hi ?? wh };
}

const REF = entry("qwen3-06", "Qwen3-0.6B", 600, 0.53);
const EXAMPLE: Entry[] = [
  entry("pythia", "Pythia-31M", 31, 0.01),
  entry("smollm2", "SmolLM2-360M", 360, 0.08),
  entry("qwen25", "Qwen2.5-0.5B", 500, 0.38),
  entry("qwen3-06", "Qwen3-0.6B", 600, 0.55),
  entry("qwen3-17", "Qwen3-1.7B", 1700, 0.74),
];

function entriesOf(runs: CourseRun[]): { list: Entry[]; example: boolean } {
  const list: Entry[] = [];
  for (const key of ORDER) {
    const run = runs.find((r) => r.run === key);
    if (run && run.accuracy !== null && Number.isFinite(run.accuracy)) {
      const m = META[key];
      list.push(entry(key, m.label, m.size, run.accuracy, run.interval_low, run.interval_high));
    }
  }
  if (list.length === 0) return { list: EXAMPLE, example: true };
  list.push(REF);
  list.sort((a, b) => a.size - b.size);
  return { list, example: false };
}

const W = 720;
const H = 360;

function sizeText(m: number): string {
  return m >= 1000 ? `${num(m / 1000, 1)} B` : `${m} M`;
}

function Race({ list, t }: { list: Entry[]; t: number }) {
  const best = list.reduce((a, b) => (b.acc > a.acc ? b : a));
  const rowH = Math.min(58, 300 / list.length);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <line x1={170} y1={20} x2={170} y2={20 + rowH * list.length} stroke={C.hair} />
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v}>
          <line
            x1={170 + v * 500}
            y1={20}
            x2={170 + v * 500}
            y2={20 + rowH * list.length}
            stroke={C.grid}
          />
          <text x={170 + v * 500} y={H - 18} fontSize={12} textAnchor="middle" fill={C.muted}>
            {`${v * 100}%`}
          </text>
        </g>
      ))}
      {list.map((e, i) => {
        const p = ease(span(t, i * 0.08, 0.55 + i * 0.08));
        const y = 20 + i * rowH;
        const win = e.key === best.key;
        return (
          <g key={e.key}>
            <text
              x={160}
              y={y + rowH / 2 + 4}
              fontSize={13}
              textAnchor="end"
              fill={win ? C.accent : C.ink}
              fontWeight={win ? 700 : 400}
            >
              {e.label}
            </text>
            <rect
              x={170}
              y={y + 8}
              width={Math.max(2, e.acc * 500 * p)}
              height={rowH - 16}
              rx={3}
              fill={win ? C.accent : C.muted}
              opacity={win ? 1 : 0.55}
            />
            <text
              x={176 + e.acc * 500 * p}
              y={y + rowH / 2 + 4}
              fontSize={13}
              fill={win ? C.accent : C.ink}
            >
              {pct(e.acc * p)}
            </text>
          </g>
        );
      })}
      <text x={170} y={H - 2} fontSize={12} fill={C.muted}>
        Accuracy on 100 dev problems, same prompt, same scorer
      </text>
    </svg>
  );
}

function SizePlot({ list, t }: { list: Entry[]; t: number }) {
  const x0 = 60;
  const x1 = 690;
  const y0 = 30;
  const y1 = 300;
  const lx = (m: number) =>
    x0 + ((Math.log10(m) - Math.log10(20)) / (Math.log10(3000) - Math.log10(20))) * (x1 - x0);
  const ly = (a: number) => y1 - a * (y1 - y0);
  const hot = new Set(["smollm2", "qwen25"]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v}>
          <line x1={x0} y1={ly(v)} x2={x1} y2={ly(v)} stroke={C.grid} />
          <text x={x0 - 6} y={ly(v) + 4} fontSize={12} textAnchor="end" fill={C.muted}>
            {`${v * 100}%`}
          </text>
        </g>
      ))}
      {[30, 100, 300, 1000, 3000].map((m) => (
        <text key={m} x={lx(m)} y={y1 + 18} fontSize={12} textAnchor="middle" fill={C.muted}>
          {sizeText(m)}
        </text>
      ))}
      <text x={(x0 + x1) / 2} y={H - 8} fontSize={12} textAnchor="middle" fill={C.muted}>
        Weights (log scale)
      </text>
      {list.map((e, i) => {
        const p = ease(span(t, i * 0.12, 0.4 + i * 0.12));
        const h = hot.has(e.key);
        const col = h ? C.accent : C.ink;
        const cy = ly(lerp(0, e.acc, p));
        return (
          <g key={e.key} opacity={p}>
            <line
              x1={lx(e.size)}
              x2={lx(e.size)}
              y1={ly(e.hi)}
              y2={ly(e.lo)}
              stroke={col}
              strokeWidth={h ? 4 : 2.5}
              opacity={0.7}
            />
            <circle cx={lx(e.size)} cy={cy} r={h ? 8 : 6} fill={col} />
            <text x={lx(e.size)} y={ly(e.hi) - 8} fontSize={12} textAnchor="middle" fill={col}>
              {`${e.label} ${pct(e.acc)}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function pairOf(list: Entry[]): [Entry, Entry] | null {
  const s = [...list].sort((a, b) => a.acc - b.acc);
  for (let i = 0; i + 1 < s.length; i += 1) if (s[i].hi >= s[i + 1].lo) return [s[i], s[i + 1]];
  return null;
}

function Overlap({ list, t }: { list: Entry[]; t: number }) {
  const pair = pairOf(list);
  const x0 = 80;
  const x1 = 670;
  const px = (v: number) => x0 + v * (x1 - x0);
  const p = ease(span(t, 0, 0.5));
  const q = ease(span(t, 0.45, 0.85));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v}>
          <line x1={px(v)} y1={60} x2={px(v)} y2={250} stroke={C.grid} />
          <text x={px(v)} y={270} fontSize={12} textAnchor="middle" fill={C.muted}>
            {`${v * 100}%`}
          </text>
        </g>
      ))}
      {pair ? (
        <g>
          {pair.map((e, i) => {
            const y = 100 + i * 70;
            return (
              <g key={e.key}>
                <text x={x0} y={y - 14} fontSize={13} fill={C.ink}>
                  {`${e.label}: ${pct(e.acc)} (${pct(e.lo)} to ${pct(e.hi)})`}
                </text>
                <rect
                  x={px(e.lo)}
                  y={y - 6}
                  width={(px(e.hi) - px(e.lo)) * p}
                  height={16}
                  rx={3}
                  fill={C.muted}
                  opacity={0.6}
                />
                <circle cx={px(e.acc)} cy={y + 2} r={6} fill={C.ink} opacity={p} />
              </g>
            );
          })}
          {pair[0].hi >= pair[1].lo ? (
            <g opacity={q}>
              <rect
                x={px(pair[1].lo)}
                y={70}
                width={Math.max(4, px(Math.min(pair[0].hi, pair[1].hi)) - px(pair[1].lo))}
                height={150}
                fill={C.accent}
                opacity={0.35}
              />
              <text x={x0} y={308} fontSize={14} fontWeight={700} fill={C.accent}>
                {`Intervals overlap by ${num((Math.min(pair[0].hi, pair[1].hi) - pair[1].lo) * 100, 0)} points: not a finding`}
              </text>
            </g>
          ) : null}
        </g>
      ) : (
        <text x={x0} y={150} fontSize={14} fill={C.ink}>
          No two neighbours overlap: every gap here is a real difference.
        </text>
      )}
    </svg>
  );
}

const STATE_TEXT: Record<string, string> = {
  "not-run": "not run",
  queued: "queued",
  running: "running",
  finished: "finished",
  failed: "failed",
  stopped: "stopped",
};

function Runs({
  runs,
  status,
  t,
}: Pick<StepAnimProps, "status"> & { runs: CourseRun[]; t: number }) {
  const pulse = 0.55 + 0.45 * Math.sin(t * Math.PI * 8);
  const ev = status?.evaluation ?? null;
  const rows = [
    ...ORDER.map((k) => runs.find((r) => r.run === k)).filter((r): r is CourseRun => !!r),
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {rows.map((r, i) => {
        const y = 24 + i * 68;
        const busy = r.state === "queued" || r.state === "running";
        const frac =
          r.state === "finished"
            ? 1
            : r.state === "running" && ev && ev.total > 0
              ? ev.scored / ev.total
              : 0;
        return (
          <g key={r.run} opacity={busy ? pulse : 1}>
            <text x={20} y={y + 20} fontSize={14} fill={r.state === "running" ? C.accent : C.ink}>
              {META[r.run]?.label ?? r.run}
            </text>
            <text x={20} y={y + 40} fontSize={12} fill={C.muted}>
              {`${STATE_TEXT[r.state] ?? r.state}${r.minutes ? `, ${num(r.minutes, 1)} min` : ""}`}
            </text>
            <rect x={230} y={y + 6} width={340} height={22} rx={3} fill="none" stroke={C.hair} />
            <rect
              x={230}
              y={y + 6}
              width={340 * frac}
              height={22}
              rx={3}
              fill={r.state === "running" ? C.accent : C.muted}
              opacity={0.7}
            />
            <text x={580} y={y + 22} fontSize={14} fill={C.ink}>
              {r.state === "finished"
                ? `${pct(r.accuracy)} (${pct(r.interval_low)} to ${pct(r.interval_high)})`
                : r.state === "running" && ev
                  ? `${ev.scored} of ${ev.total} scored`
                  : "waiting"}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Animation({ step, live, status }: StepAnimProps) {
  const { list, example } = entriesOf(step.runs);
  const best = list.reduce((a, b) => (b.acc > a.acc ? b : a));
  const smol = list.find((e) => e.key === "smollm2");
  const q25 = list.find((e) => e.key === "qwen25");
  const pair = pairOf(list);
  const ev = status?.evaluation ?? null;
  const finished = step.runs.filter((r) => r.state === "finished").length;
  const liveNow = step.runs.find((r) => r.state === "running");
  const gap = smol && q25 ? Math.abs(q25.acc - smol.acc) * 100 : null;
  return (
    <AnimStage
      stepId="c05"
      title="Same test, five designs"
      live={live}
      liveScene={3}
      example={example}
      scenes={[
        {
          title: "The big picture",
          caption: `Five models sit the same exam. ${best.label} gets furthest, with ${pct(best.acc)} right.`,
        },
        {
          title: "Size and training",
          caption:
            gap !== null && smol && q25
              ? `Bigger is not simply better: ${q25.label} (${pct(q25.acc)}) and ${smol.label} (${pct(smol.acc)}) are close in size but ${num(gap, 0)} points apart. The bars are each score's interval.`
              : "Accuracy against the number of weights; the bars are each score's interval.",
        },
        {
          title: "Is a gap real?",
          caption: pair
            ? `${pair[0].label} and ${pair[1].label} have overlapping intervals (orange): that gap is not a finding.`
            : "No two neighbours overlap, so each gap here is a finding.",
        },
        {
          title: "Your numbers",
          caption: live
            ? `The runs are going: ${liveNow ? `${META[liveNow.run]?.label ?? liveNow.run} is being scored` : "waiting for the GPU"}${ev ? `, ${ev.scored} of ${ev.total} problems done` : ""}.`
            : `${finished} of ${step.runs.length} runs finished, each scored on 100 dev problems.`,
        },
      ]}
      facts={
        <p>
          {list.map((e) => `${e.label} ${pct(e.acc)} (${pct(e.lo)} to ${pct(e.hi)})`).join("; ")}.
          {ev ? ` Scoring now: ${ev.scored} of ${ev.total} problems.` : ""}
        </p>
      }
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Race list={list} t={t} />
        ) : scene === 1 ? (
          <SizePlot list={list} t={t} />
        ) : scene === 2 ? (
          <Overlap list={list} t={t} />
        ) : (
          <Runs runs={step.runs} status={status} t={t} />
        )
      }
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
