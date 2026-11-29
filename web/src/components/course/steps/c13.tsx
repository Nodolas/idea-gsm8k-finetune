/**
 * Step c13's "See it" animation: batch size (lab lesson l07).
 * Scenes: the hiker who asks one or many people, per-example gradients averaged into one step,
 * the real training-loss curves per variant, and the run's numbers.
 */
import {
  AnimStage,
  C,
  SERIES,
  allEnded,
  ease,
  labLive,
  lerp,
  linePoints,
  lossSeries,
  num,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabLesson, LabVariantResult } from "@/lib/api";

const EXAMPLES = 800;
/** Fixed pseudo-noise, one value per example arrow (no randomness at render time). */
const NOISE = [0.9, -1.3, 0.4, -0.6, 1.5, -0.2, 1.1, -1.0, 0.2, 0.7, -0.8, -0.4];

interface Row {
  name: string;
  label: string;
  batch: number;
  steps: number | null;
  sps: number | null;
  dev: number | null;
  points: Array<{ x: number; y: number }>;
  color: string;
}

function batchOf(result: LabVariantResult): number {
  const fromConfig = result.summary?.config?.batch_size;
  if (typeof fromConfig === "number" && fromConfig > 0) return fromConfig;
  const m = /(\d+)\s*$/.exec(result.name);
  return m ? Number(m[1]) : 1;
}

function exampleCurve(batch: number): Array<{ x: number; y: number }> {
  const steps = Math.round(EXAMPLES / batch);
  const n = Math.min(steps, 40);
  const out: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= n; i++) {
    const s = Math.round((i / n) * steps);
    const wobble = Math.sin(i * 2.3 + batch) * (0.5 / Math.sqrt(batch));
    out.push({ x: s * batch, y: 1.4 + 1.6 * Math.exp((-3 * i) / n) + wobble * 0.5 });
  }
  return out;
}

function buildRows(lab: LabLesson | null): { rows: Row[]; example: boolean } {
  const results = lab?.results ?? [];
  const real = results.some((r) => r.lines.length > 0 || r.summary !== null);
  if (!real) {
    const ex: Array<[number, number, number, number]> = [
      [1, 800, 0.3, 2.1],
      [8, 100, 1.2, 1.9],
      [32, 25, 3.5, 2.0],
    ];
    return {
      example: true,
      rows: ex.map(([batch, steps, sps, dev], i) => ({
        name: `batch-${batch}`,
        label: `Batch size ${batch}`,
        batch,
        steps,
        sps,
        dev,
        points: exampleCurve(batch),
        color: SERIES[i],
      })),
    };
  }
  const rows = results.map((r, i) => {
    const batch = batchOf(r);
    const { train } = lossSeries(r);
    const last = r.lines.reduce((a, l) => Math.max(a, l.total_steps), 0);
    return {
      name: r.name,
      label: r.label,
      batch,
      steps: r.summary?.steps ?? (last > 0 ? last : null),
      sps: r.summary?.seconds_per_step ?? null,
      dev: r.summary?.dev_loss_after ?? null,
      points: train.map((p) => ({ x: p.x * batch, y: p.y })),
      color: SERIES[i % SERIES.length],
    };
  });
  return { rows, example: false };
}

function Arrow({
  x,
  y,
  len,
  angle,
  color,
  width,
}: {
  x: number;
  y: number;
  len: number;
  angle: number;
  color: string;
  width: number;
}) {
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  const h = 9;
  const a1 = angle + Math.PI - 0.45;
  const a2 = angle + Math.PI + 0.45;
  return (
    <g>
      <line
        x1={x}
        y1={y}
        x2={ex}
        y2={ey}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
      <polygon
        points={`${ex},${ey} ${ex + Math.cos(a1) * h},${ey + Math.sin(a1) * h} ${ex + Math.cos(a2) * h},${ey + Math.sin(a2) * h}`}
        fill={color}
      />
    </g>
  );
}

function Hiker({ t }: { t: number }) {
  const p = ease(span(t, 0.05, 0.95));
  const lanes = [
    {
      y: 110,
      hops: 24,
      jitter: 16,
      color: C.muted,
      label: "Ask 1 person each time: a wobbly arrow, many small steps",
      w: 2,
    },
    {
      y: 250,
      hops: 5,
      jitter: 0,
      color: C.accent,
      label: "Ask 32 people and average: a steady arrow, fewer steps",
      w: 3.5,
    },
  ];
  return (
    <svg viewBox="0 0 720 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {lanes.map((lane, li) => {
        const pts = Array.from({ length: lane.hops + 1 }, (_, i) => ({
          x: 40 + (640 * i) / lane.hops,
          y:
            lane.y +
            (i % 2 === 0 ? 0 : 1) * lane.jitter * Math.sin(i * 1.7 + 1) +
            (lane.jitter ? 0 : 0),
        }));
        const upto = p * lane.hops;
        const whole = Math.floor(upto);
        const shown = pts.slice(0, whole + 1);
        if (whole < lane.hops) {
          const a = pts[whole];
          const b = pts[whole + 1];
          const f = upto - whole;
          shown.push({ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) });
        }
        const head = shown[shown.length - 1];
        return (
          <g key={li}>
            <text
              x={40}
              y={lane.y - 46}
              fontSize={13}
              fill={li === 1 ? C.accent : C.muted}
              fontWeight={li === 1 ? 600 : 400}
            >
              {lane.label}
            </text>
            <line x1={40} y1={lane.y} x2={680} y2={lane.y} stroke={C.grid} strokeDasharray="4 5" />
            <polyline
              points={shown.map((s) => `${s.x.toFixed(1)},${s.y.toFixed(1)}`).join(" ")}
              fill="none"
              stroke={lane.color}
              strokeWidth={lane.w}
              strokeLinejoin="round"
            />
            {pts.slice(0, whole + 1).map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={li === 1 ? 5 : 2.5} fill={lane.color} />
            ))}
            <circle cx={head.x} cy={head.y} r={8} fill={lane.color} />
            <text x={680} y={lane.y + 34} fontSize={12} textAnchor="end" fill={C.muted}>
              {`${lane.hops} steps to see the same examples`}
            </text>
            <text x={680} y={lane.y - 12} fontSize={12} textAnchor="end" fill={C.ink}>
              downhill goal
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Averaging({ t, small, large }: { t: number; small: Row; large: Row }) {
  const panels = [small, large];
  const trueAngle = -Math.PI / 3;
  const gather = ease(span(t, 0.45, 0.85));
  return (
    <svg viewBox="0 0 720 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {panels.map((row, pi) => {
        const ox = 40 + pi * 360;
        const cx = ox + 140;
        const cy = 220;
        const n = Math.min(row.batch, NOISE.length);
        const angles = NOISE.slice(0, n).map((z) => trueAngle + z * 0.8);
        const mean = angles.reduce((a, b) => a + b, 0) / n;
        const appear = ease(span(t, 0.05, 0.4));
        const accent = pi === 1;
        const perEpoch = Math.max(1, Math.round(EXAMPLES / row.batch));
        return (
          <g key={pi}>
            <text x={ox} y={28} fontSize={14} fontWeight={600} fill={accent ? C.accent : C.ink}>
              {`Batch size ${row.batch}`}
            </text>
            <text x={ox} y={48} fontSize={12} fill={C.muted}>
              {row.batch > NOISE.length
                ? `one arrow per example (12 of ${row.batch} drawn)`
                : "one arrow per example"}
            </text>
            <circle cx={cx} cy={cy} r={5} fill={C.ink} />
            {angles.map((a, i) => (
              <Arrow
                key={i}
                x={cx}
                y={cy}
                len={90 * appear}
                angle={lerp(a, mean, gather)}
                color={C.muted}
                width={1.5}
              />
            ))}
            <g opacity={gather}>
              <Arrow
                x={cx}
                y={cy}
                len={120}
                angle={mean}
                color={accent ? C.accent : C.ink}
                width={4.5}
              />
            </g>
            <text x={cx} y={cy + 30} textAnchor="middle" fontSize={12} fill={C.muted}>
              {gather > 0.5 ? "average = the step's direction" : "each example points its own way"}
            </text>
            <rect
              x={ox}
              y={290}
              width={300}
              height={50}
              rx={3}
              fill="none"
              stroke={accent ? C.accent : C.hair}
            />
            <text x={ox + 150} y={312} textAnchor="middle" fontSize={13} fill={C.ink}>
              {`${EXAMPLES} examples / ${row.batch} per step`}
            </text>
            <text
              x={ox + 150}
              y={331}
              textAnchor="middle"
              fontSize={14}
              fontWeight={600}
              fill={accent ? C.accent : C.ink}
            >
              {`${perEpoch} steps per epoch`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Curves({
  t,
  rows,
  live,
  example,
}: {
  t: number;
  rows: Row[];
  live: boolean;
  example: boolean;
}) {
  const W = 720;
  const H = 360;
  const box = { w: W - 90, h: H - 90, pad: 0 };
  const all = rows.flatMap((r) => r.points);
  const xMax = Math.max(1, ...all.map((p) => p.x));
  const ys = all.map((p) => p.y);
  const yMin = ys.length ? Math.min(...ys) : 0;
  const yMax = ys.length ? Math.max(...ys) : 1;
  const grow = live && !example ? 1 : ease(span(t, 0.05, 0.9));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(60,20)">
        <rect width={box.w} height={box.h} fill="none" stroke={C.hair} />
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={0} x2={box.w} y1={box.h * f} y2={box.h * f} stroke={C.grid} />
        ))}
        {rows.map((r, i) => {
          const upto = r.points.filter((p) => p.x <= xMax * grow);
          if (upto.length < 2) return null;
          return (
            <polyline
              key={r.name}
              points={linePoints(upto, { ...box, xMax, yMin, yMax })}
              fill="none"
              stroke={r.color}
              strokeWidth={i === rows.length - 1 ? 3 : 1.8}
              strokeLinejoin="round"
            />
          );
        })}
        <text x={0} y={box.h + 22} fontSize={12} fill={C.muted}>
          0
        </text>
        <text x={box.w} y={box.h + 22} textAnchor="end" fontSize={12} fill={C.muted}>
          {`${xMax} examples seen (step × batch size)`}
        </text>
        <text x={-8} y={10} textAnchor="end" fontSize={12} fill={C.muted}>
          {num(yMax)}
        </text>
        <text x={-8} y={box.h} textAnchor="end" fontSize={12} fill={C.muted}>
          {num(yMin)}
        </text>
        <text x={4} y={box.h + 44} fontSize={12} fill={C.ink}>
          training loss: the 1-example curve jumps, the big batch is smooth
        </text>
      </g>
      {rows.map((r, i) => (
        <g key={r.name} transform={`translate(${470 + 0},${34 + i * 18})`}>
          <rect width={12} height={4} y={4} fill={r.color} />
          <text x={18} y={11} fontSize={12} fill={C.ink}>
            {r.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Numbers({ t, rows }: { t: number; rows: Row[] }) {
  const grow = ease(span(t, 0.05, 0.7));
  const cols: Array<{
    title: string;
    pick: (r: Row) => number | null;
    fmt: (v: number) => string;
  }> = [
    { title: "Steps", pick: (r) => r.steps, fmt: (v) => String(v) },
    { title: "Seconds per step", pick: (r) => r.sps, fmt: (v) => v.toFixed(2) },
    { title: "Dev loss after", pick: (r) => r.dev, fmt: (v) => v.toFixed(3) },
  ];
  return (
    <svg viewBox="0 0 720 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {cols.map((col, ci) => {
        const ox = 20 + ci * 235;
        const vals = rows.map((r) => col.pick(r));
        const max = Math.max(1e-9, ...vals.map((v) => v ?? 0));
        return (
          <g key={col.title}>
            <text x={ox} y={30} fontSize={14} fontWeight={600} fill={ci === 0 ? C.accent : C.ink}>
              {col.title}
            </text>
            {rows.map((r, i) => {
              const v = vals[i];
              const y = 60 + i * 80;
              return (
                <g key={r.name}>
                  <text x={ox} y={y + 12} fontSize={12} fill={C.muted}>
                    {r.label}
                  </text>
                  <rect
                    x={ox}
                    y={y + 20}
                    width={190 * grow * ((v ?? 0) / max)}
                    height={18}
                    fill={r.color}
                  />
                  <text x={ox} y={y + 56} fontSize={13} fill={C.ink}>
                    {v === null ? "not finished yet" : col.fmt(v)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function Animation({ lab, live }: StepAnimProps) {
  const { rows, example } = buildRows(lab);
  const sorted = [...rows].sort((a, b) => a.batch - b.batch);
  const small = sorted[0];
  const large = sorted[sorted.length - 1];
  const lv = labLive(lab);
  const fmtRow = (r: Row) =>
    `${r.label}: ${r.steps ?? "?"} steps, ${r.sps === null ? "?" : r.sps.toFixed(2)} s per step, dev loss ${r.dev === null ? "?" : r.dev.toFixed(3)}`;
  const runningLabel = rows.find((r) => r.name === lv.variant)?.label ?? lv.variant;
  const liveText =
    live && lv.running && lv.variant
      ? `Now training ${runningLabel}: step ${lv.step} of ${lv.total}${lv.loss === null ? "" : `, training loss ${lv.loss.toFixed(3)}`}. `
      : live
        ? "The lesson is starting. "
        : "";
  return (
    <AnimStage
      stepId="c13"
      title="Batch size: how many examples one step averages"
      live={live}
      liveScene={2}
      example={example}
      scenes={[
        {
          title: "The big picture",
          caption:
            "A hiker finds the way downhill by asking people. Asking one person gives a wobbly arrow and many small steps; asking 32 and averaging gives a steady arrow, but fewer steps for the same walk.",
        },
        {
          title: "Under the hood",
          caption: `Every example gives its own gradient arrow. A step averages the arrows of one batch: batch ${small.batch} takes ${Math.max(1, Math.round(EXAMPLES / small.batch))} steps per epoch, batch ${large.batch} only ${Math.max(1, Math.round(EXAMPLES / large.batch))}.`,
        },
        {
          title: "Training curves",
          caption:
            "The training loss of each variant, drawn against examples seen (step times batch size) so they compare fairly: the small batch is noisy, the large one smooth.",
          ms: 8000,
        },
        {
          title: "Your numbers",
          caption:
            "Steps, seconds per step and dev loss after training for each batch size, from the lesson's runs.",
        },
      ]}
      facts={
        <>
          {liveText}
          {sorted.map((r) => fmtRow(r)).join(". ")}.
        </>
      }
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Hiker t={t} />
        ) : scene === 1 ? (
          <Averaging t={t} small={small} large={large} />
        ) : scene === 2 ? (
          <Curves t={t} rows={sorted} live={live} example={example} />
        ) : (
          <Numbers t={t} rows={sorted} />
        )
      }
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
  guessReveal: (results, options) => {
    if (!allEnded(results) || options.length === 0) return null;
    const rows = results
      .map((r) => ({ r, batch: batchOf(r), s: r.summary }))
      .sort((a, b) => a.batch - b.batch);
    const first = rows[0];
    const last = rows[rows.length - 1];
    const steps = (x: (typeof rows)[number]) => x.s?.steps ?? 0;
    const dev = (x: (typeof rows)[number]) =>
      x.s?.dev_loss_after === null || x.s?.dev_loss_after === undefined
        ? "n/a"
        : x.s.dev_loss_after.toFixed(3);
    const sps = (x: (typeof rows)[number]) => (x.s ? x.s.seconds_per_step.toFixed(2) : "n/a");
    // Option 0 is the right one: fewer steps with a bigger batch. The run's numbers are quoted, not used to choose.
    const right = options[0];
    const why =
      `Batch size ${first.batch} took ${steps(first)} steps at ${sps(first)} s per step, batch size ${last.batch} only ${steps(last)} steps at ${sps(last)} s per step. ` +
      `The same data gives fewer steps with a bigger batch, because each step averages more examples. ` +
      `Dev loss after training was ${dev(first)} for batch ${first.batch} and ${dev(last)} for batch ${last.batch}: fewer updates at the same learning rate often leave the model less trained. ` +
      `The loss curve of the small batch jumps more, since one example is a noisy guide.`;
    return { right, why };
  },
};
export default stepModule;
