/**
 * Step c08, "Learning rate": the animation and the guess reveal (AC12.5.14-AC12.5.16).
 *
 * Four scenes: balls rolling down the same valley with four step sizes, the update rule drawn as
 * arrows scaled by the rate, the four real training-loss curves, and the dev loss after training.
 */
import {
  AnimStage,
  C,
  SERIES,
  allEnded,
  ease,
  labLive,
  lerp,
  lossSeries,
  num,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabLesson, LabVariantResult } from "@/lib/api";

const W = 720;
const H = 360;
const RATES = ["1e-5", "1e-4", "1e-3", "1e-2"];
const EXAMPLE_END = [3.33, 2.77, 2.37, 4.41];
const EXAMPLE_START = 3.4;
const EXAMPLE_STEPS = 24;

interface Pt {
  x: number;
  y: number;
}

interface Row {
  rate: string;
  label: string;
  train: Pt[];
  devAfter: number | null;
  devBefore: number | null;
  steps: number;
}

function rateOf(result: LabVariantResult, index: number): string {
  const match = /(\d+(?:\.\d+)?e-\d+)/.exec(result.name);
  return match ? match[1] : (RATES[index] ?? `#${index + 1}`);
}

/** The deterministic example curve of variant `i` (no data yet). */
function exampleTrain(i: number): Pt[] {
  const out: Pt[] = [];
  for (let s = 1; s <= EXAMPLE_STEPS; s++) {
    const f = s / EXAMPLE_STEPS;
    const wobble = i === 3 ? 0.45 * Math.sin(s * 1.7) * f : 0.04 * Math.sin(s * 2.3);
    out.push({ x: s, y: EXAMPLE_START + (EXAMPLE_END[i] - EXAMPLE_START) * f ** 0.8 + wobble });
  }
  return out;
}

function buildRows(lab: LabLesson | null): { rows: Row[]; example: boolean } {
  const results = lab?.results ?? [];
  const real = results.map((r, i) => {
    const train = lossSeries(r).train;
    return {
      rate: rateOf(r, i),
      label: r.label,
      train,
      devAfter: r.summary?.dev_loss_after ?? null,
      devBefore: r.summary?.dev_loss_before ?? null,
      steps: Math.max(0, ...r.lines.map((l) => l.step)),
    };
  });
  const hasData = real.some((r) => r.train.length >= 2 || r.devAfter !== null);
  if (hasData) return { rows: real, example: false };
  return {
    rows: RATES.map((rate, i) => ({
      rate,
      label: `Learning rate ${rate}`,
      train: exampleTrain(i),
      devAfter: EXAMPLE_END[i] + 0.03,
      devBefore: 3.44,
      steps: EXAMPLE_STEPS,
    })),
    example: true,
  };
}

function bestIndex(rows: Row[]): number {
  let best = -1;
  rows.forEach((r, i) => {
    if (r.devAfter !== null && (best < 0 || r.devAfter < (rows[best].devAfter ?? Infinity)))
      best = i;
  });
  return best;
}

// ---------------------------------------------------------------- scene 0: the valley

const VISUAL_RATE = [0.02, 0.12, 0.42, 1.18];
const HOPS = 14;

function ballPath(i: number): number[] {
  const xs = [-1];
  for (let n = 0; n < HOPS; n++) {
    const x = xs[n];
    xs.push(Math.max(-2.2, Math.min(2.2, x - VISUAL_RATE[i] * 2 * x)));
  }
  return xs;
}

function Valleys({ t, rows, winner }: { t: number; rows: Row[]; winner: number }) {
  const k = ease(span(t, 0.05, 0.95)) * HOPS;
  const n = Math.min(HOPS - 1, Math.floor(k));
  const frac = k - n;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <text x={W / 2} y={26} textAnchor="middle" fontSize={13} fill={C.ink}>
        Same valley, same start, four step sizes
      </text>
      {rows.slice(0, 4).map((row, i) => {
        const cx = 90 + i * 180;
        const win = i === winner;
        const px = (x: number) => cx + Math.max(-1.35, Math.min(1.35, x)) * 62;
        const py = (x: number) => 270 - Math.min(1.9, x * x) * 100;
        const path = ballPath(i);
        const curve = Array.from({ length: 41 }, (_, j) => {
          const x = -1.3 + (j * 2.6) / 40;
          return `${px(x).toFixed(1)},${py(x).toFixed(1)}`;
        }).join(" ");
        const x = lerp(path[n], path[n + 1], frac);
        const trail = [...path.slice(0, n + 1), x].map((v) => `${px(v)},${py(v)}`).join(" ");
        const out = Math.abs(x) > 1.35;
        const colour = win ? C.accent : i === 3 ? C.danger : C.ink;
        return (
          <g key={row.rate}>
            <polyline points={curve} fill="none" stroke={C.hair} strokeWidth={2} />
            <polyline points={trail} fill="none" stroke={colour} strokeWidth={1.5} opacity={0.6} />
            <circle cx={px(x)} cy={py(x) - 8} r={win ? 9 : 7} fill={colour} />
            {out ? (
              <text x={cx} y={78} textAnchor="middle" fontSize={12} fill={C.danger}>
                flew out of the valley
              </text>
            ) : null}
            <text
              x={cx}
              y={305}
              textAnchor="middle"
              fontSize={win ? 15 : 13}
              fontWeight={win ? 700 : 400}
              fill={win ? C.accent : C.ink}
            >
              {row.rate}
            </text>
            <text x={cx} y={324} textAnchor="middle" fontSize={12} fill={win ? C.accent : C.muted}>
              {["tiny steps", "steady steps", "big steps", "huge steps"][i] ?? ""}
            </text>
            {win ? (
              <text x={cx} y={348} textAnchor="middle" fontSize={12} fill={C.accent}>
                lowest dev loss
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------- scene 1: the update rule

const ARROW = [6, 40, 190, 420];

function UpdateRule({ t, rows, winner }: { t: number; rows: Row[]; winner: number }) {
  const grow = ease(span(t, 0.1, 0.8));
  const start = 610;
  const bottom = 410;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <text x={W / 2} y={30} textAnchor="middle" fontSize={15} fill={C.ink}>
        new weight = old weight −{" "}
        <tspan fill={C.accent} fontWeight={700}>
          learning rate
        </tspan>{" "}
        × gradient
      </text>
      <line x1={bottom} x2={bottom} y1={52} y2={318} stroke={C.hair} strokeDasharray="4 4" />
      <text x={bottom} y={338} textAnchor="middle" fontSize={12} fill={C.muted}>
        best weight (loss lowest)
      </text>
      {rows.slice(0, 4).map((row, i) => {
        const y = 82 + i * 64;
        const win = i === winner;
        const len = (ARROW[i] ?? 10) * grow;
        const colour = win ? C.accent : i === 3 ? C.danger : C.muted;
        return (
          <g key={row.rate}>
            <text
              x={16}
              y={y + 4}
              fontSize={14}
              fontWeight={win ? 700 : 400}
              fill={win ? C.accent : C.ink}
            >
              {row.rate}
            </text>
            <circle cx={start} cy={y} r={7} fill={C.ink} />
            <line
              x1={start - 8}
              x2={start - Math.max(2, len)}
              y1={y}
              y2={y}
              stroke={colour}
              strokeWidth={win ? 5 : 3}
            />
            <polygon
              points={`${start - len - 10},${y} ${start - len},${y - 6} ${start - len},${y + 6}`}
              fill={colour}
            />
            <text x={80} y={y + 4} fontSize={12} fill={C.muted}>
              {["a nudge", "a step", "a stride", "a leap"][i] ?? ""}
            </text>
          </g>
        );
      })}
      <text x={start} y={338} textAnchor="middle" fontSize={12} fill={C.muted}>
        weight now
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------- scene 2: the real curves

function Curves({
  t,
  rows,
  winner,
  live,
  running,
}: {
  t: number;
  rows: Row[];
  winner: number;
  live: boolean;
  running: number;
}) {
  const left = 62;
  const right = 560;
  const top = 44;
  const bottom = 300;
  const all = rows.flatMap((r) => r.train.map((p) => p.y));
  const yMin = Math.floor(Math.min(...all, 2) * 2) / 2;
  const yMax = Math.ceil(Math.max(...all, 3.5) * 2) / 2;
  const xMax = Math.max(1, ...rows.map((r) => Math.max(0, ...r.train.map((p) => p.x))));
  const reveal = live ? 1 : ease(span(t, 0.05, 0.9));
  const px = (x: number) => left + (x / xMax) * (right - left);
  const py = (y: number) => bottom - ((y - yMin) / (yMax - yMin || 1)) * (bottom - top);
  const ticks = [0, 1, 2, 3, 4].map((n) => yMin + ((yMax - yMin) * n) / 4);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={left} x2={right} y1={py(v)} y2={py(v)} stroke={C.grid} />
          <text x={left - 6} y={py(v) + 4} textAnchor="end" fontSize={11} fill={C.muted}>
            {v.toFixed(1)}
          </text>
        </g>
      ))}
      <text x={left} y={30} fontSize={12} fill={C.muted}>
        training loss (lower is better)
      </text>
      <text x={(left + right) / 2} y={332} textAnchor="middle" fontSize={12} fill={C.muted}>
        training step
      </text>
      {rows.slice(0, 4).map((row, i) => {
        const win = i === winner;
        const colour = win ? C.accent : (SERIES[i + 1] ?? C.muted);
        const shown = row.train.filter((p) => p.x <= reveal * xMax + 1e-9);
        const last = shown[shown.length - 1];
        return (
          <g key={row.rate}>
            {shown.length >= 2 ? (
              <polyline
                points={shown.map((p) => `${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(" ")}
                fill="none"
                stroke={colour}
                strokeWidth={win ? 3 : 1.8}
                opacity={win ? 1 : 0.85}
              />
            ) : null}
            {last ? (
              <circle cx={px(last.x)} cy={py(last.y)} r={i === running ? 6 : 4} fill={colour} />
            ) : null}
            <rect x={578} y={64 + i * 44} width={14} height={4} fill={colour} />
            <text
              x={598}
              y={70 + i * 44}
              fontSize={13}
              fontWeight={win || i === running ? 700 : 400}
              fill={win ? C.accent : C.ink}
            >
              {row.rate}
            </text>
            <text x={598} y={86 + i * 44} fontSize={11} fill={C.muted}>
              {i === running ? "training now" : last ? `ends at ${num(last.y)}` : "waiting"}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------- scene 3: your numbers

function Bars({ t, rows, winner }: { t: number; rows: Row[]; winner: number }) {
  const grow = ease(span(t, 0.05, 0.7));
  const before = rows.find((r) => r.devBefore !== null)?.devBefore ?? null;
  const vals = rows.map((r) => r.devAfter ?? 0);
  const yMax = Math.max(1, Math.ceil(Math.max(...vals, before ?? 0) + 0.3));
  const base = 290;
  const scale = 220 / yMax;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <text x={20} y={26} fontSize={13} fill={C.ink}>
        Dev loss after training (lower is better)
      </text>
      <line x1={40} x2={W - 20} y1={base} y2={base} stroke={C.hair} />
      {before !== null ? (
        <g>
          <line
            x1={40}
            x2={W - 20}
            y1={base - before * scale}
            y2={base - before * scale}
            stroke={C.muted}
            strokeDasharray="5 4"
          />
          <text
            x={W - 24}
            y={base - before * scale - 6}
            textAnchor="end"
            fontSize={12}
            fill={C.muted}
          >
            before training {num(before)}
          </text>
        </g>
      ) : null}
      {rows.slice(0, 4).map((row, i) => {
        const x = 90 + i * 150;
        const win = i === winner;
        const v = row.devAfter;
        const h = (v ?? 0) * scale * grow;
        return (
          <g key={row.rate}>
            {v !== null ? (
              <>
                <rect
                  x={x}
                  y={base - h}
                  width={90}
                  height={h}
                  fill={win ? C.accent : C.muted}
                  opacity={win ? 1 : 0.55}
                />
                <text
                  x={x + 45}
                  y={base - h - 8}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight={win ? 700 : 400}
                  fill={win ? C.accent : C.ink}
                >
                  {num(v)}
                </text>
              </>
            ) : (
              <text x={x + 45} y={base - 12} textAnchor="middle" fontSize={12} fill={C.muted}>
                not finished yet
              </text>
            )}
            <text
              x={x + 45}
              y={base + 22}
              textAnchor="middle"
              fontSize={14}
              fontWeight={win ? 700 : 400}
              fill={win ? C.accent : C.ink}
            >
              {row.rate}
            </text>
            {win ? (
              <text x={x + 45} y={base + 42} textAnchor="middle" fontSize={12} fill={C.accent}>
                best
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------- the module

function Animation({ lab, live }: StepAnimProps) {
  const { rows, example } = buildRows(lab);
  const ended = lab !== null && allEnded(lab.results);
  const best = bestIndex(rows);
  const winner = ended || example ? (best >= 0 ? best : 2) : 2;
  const run = labLive(lab);
  const running = run.variant ? (lab?.results.findIndex((r) => r.name === run.variant) ?? -1) : -1;
  const runRow = running >= 0 ? rows[running] : undefined;
  const lowest = best >= 0 ? rows[best] : undefined;
  const highest = rows.length > 1 ? rows[rows.length - 1] : undefined;

  const facts = (
    <>
      {live && runRow ? (
        <p>
          {`Training ${runRow.label}: step ${run.step} of ${run.total || "?"}${
            run.loss !== null ? `, training loss ${num(run.loss)}` : ""
          }.`}
        </p>
      ) : null}
      {lowest && lowest.devAfter !== null ? (
        <p>
          {`Lowest dev loss after training: ${lowest.rate} at ${num(lowest.devAfter)}`}
          {highest && highest.devAfter !== null
            ? `; the largest rate, ${highest.rate}, ended at ${num(highest.devAfter)}.`
            : "."}
        </p>
      ) : null}
    </>
  );

  return (
    <AnimStage
      stepId="c08"
      title="Four step sizes on the same problem"
      live={live}
      liveScene={2}
      example={example}
      facts={facts}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Training is walking down a valley to its lowest point. The learning rate is the length of each step: tiny steps crawl, huge steps jump out, and one in the middle gets there.",
        },
        {
          title: "The update rule",
          caption:
            "Each step moves a weight by the learning rate times the gradient. The orange arrow shows how far the best rate moves it. The arrows are not to scale.",
        },
        {
          title: "Under the hood",
          caption:
            "The real training loss of each run, step by step. A small rate falls slowly, the best one falls fast, and the largest one zigzags and ends higher.",
          ms: 8000,
        },
        {
          title: "Your numbers",
          caption:
            "The dev loss after training for each learning rate, against the dev loss before. The orange bar is the lowest.",
        },
      ]}
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Valleys t={t} rows={rows} winner={winner} />
        ) : scene === 1 ? (
          <UpdateRule t={t} rows={rows} winner={winner} />
        ) : scene === 2 ? (
          <Curves t={t} rows={rows} winner={winner} live={live} running={running} />
        ) : (
          <Bars t={t} rows={rows} winner={winner} />
        )
      }
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
  guessReveal: (results, options) => {
    if (!allEnded(results) || options.length < 3) return null;
    const devs = results.map((r) => r.summary?.dev_loss_after ?? Infinity);
    const best = devs.indexOf(Math.min(...devs));
    const rate = (i: number) => rateOf(results[i], i);
    const right = best === 0 ? options[0] : best === results.length - 1 ? options[2] : options[1];
    const before = results[0].summary?.dev_loss_before ?? null;
    const last = results.length - 1;
    const list = results.map((_, i) => `${rate(i)} gave ${num(devs[i])}`).join(", ");
    const overshoot =
      before !== null && devs[last] > before
        ? ` The largest rate, ${rate(last)}, ended above where training started (${num(before)}): its steps overshoot, so the loss climbs instead of falling.`
        : "";
    const small =
      best !== 0
        ? ` The smallest rate, ${rate(0)}, barely moved in ${results[0].summary?.steps ?? "the"} steps.`
        : "";
    return {
      right,
      why: `Dev loss after training: ${list}. The lowest was ${rate(best)} at ${num(devs[best])}.${small}${overshoot}`,
    };
  },
};
export default stepModule;
