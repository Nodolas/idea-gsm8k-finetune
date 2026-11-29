/**
 * Step c16's "See it" animation: warm-up and schedule (lab lesson l10, AC12.5.14-AC12.5.16).
 *
 * Scene 1 is a car that speeds up gently, cruises and brakes into a parking spot against a car that
 * floors it; scene 2 draws the learning-rate schedule of each variant (real values from the run's
 * metrics lines, with the warm-up ramp in orange); scene 3 the training-loss curves (the early spike
 * circled; growing while the lesson runs); scene 4 the numbers of the run.
 */
import {
  AnimStage,
  C,
  SERIES,
  allEnded,
  clamp01,
  ease,
  labLive,
  lerp,
  lossSeries,
  num,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabLesson, LabVariantResult } from "@/lib/api";

type Pt = { x: number; y: number };

const NAMES = ["warmup-decay", "constant", "hot-start"] as const;
const LABELS = ["Warm-up, then decay", "Flat, no warm-up", "High start, no warm-up"];
const COLORS = [SERIES[1], SERIES[7], SERIES[3]];

/** The result of a variant by name (falling back to its position in the lesson). */
function pick(results: LabVariantResult[], index: number): LabVariantResult | null {
  return results.find((r) => r.name === NAMES[index]) ?? results[index] ?? null;
}

function lrSeries(result: LabVariantResult | null): Pt[] {
  if (!result) return [];
  return result.lines
    .filter((l) => l.learning_rate !== null && Number.isFinite(l.learning_rate))
    .map((l) => ({ x: l.step, y: l.learning_rate as number }))
    .sort((a, b) => a.x - b.x);
}

/** Example shapes (100 steps): warm-up then linear decay, flat from the start, three times higher. */
function exampleLr(index: number): Pt[] {
  const out: Pt[] = [];
  for (let s = 0; s <= 100; s += 5) {
    if (index === 0) out.push({ x: s, y: (s < 10 ? s / 10 : (100 - s) / 90) * 2e-4 });
    else if (index === 1) out.push({ x: s, y: 2e-4 });
    else out.push({ x: s, y: 6e-4 });
  }
  return out;
}

function exampleLoss(index: number): Pt[] {
  const out: Pt[] = [];
  for (let s = 1; s <= 100; s += 3) {
    const base = 1.6 + 1.4 * Math.exp(-s / 25);
    const wiggle = 0.05 * Math.sin(s * 1.3);
    if (index === 0) out.push({ x: s, y: base + wiggle });
    else if (index === 1) out.push({ x: s, y: base + 0.12 + 1.8 * wiggle });
    else out.push({ x: s, y: base + 0.3 + 2.2 * Math.exp(-((s - 8) ** 2) / 30) + 2 * wiggle });
  }
  return out;
}

const fmtLr = (v: number) => (v === 0 ? "0" : v.toExponential(0).replace("e-", "e-"));

interface ChartProps {
  series: Array<{ pts: Pt[]; color: string; label: string; width?: number }>;
  xMax: number;
  yMax: number;
  yLabel: string;
  /** Draw points up to this fraction of xMax (a growing curve). */
  reveal?: number;
  /** A moving dot per series at this fraction of xMax. */
  dot?: number;
  yFormat: (v: number) => string;
  extra?: React.ReactNode;
}

const W = 640;
const H = 300;
const PL = 56;
const PR = 16;
const PT = 16;
const PB = 40;

function toXY(p: Pt, xMax: number, yMax: number) {
  return {
    px: PL + (p.x / (xMax || 1)) * (W - PL - PR),
    py: PT + (1 - p.y / (yMax || 1)) * (H - PT - PB),
  };
}

function Chart({ series, xMax, yMax, yLabel, reveal = 1, dot, yFormat, extra }: ChartProps) {
  const ticks = [0, 0.5, 1];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
    >
      {ticks.map((f) => {
        const y = PT + (1 - f) * (H - PT - PB);
        return (
          <g key={f}>
            <line x1={PL} x2={W - PR} y1={y} y2={y} stroke={C.grid} strokeWidth={1} />
            <text x={PL - 6} y={y + 4} textAnchor="end" fontSize={11} fill={C.muted}>
              {yFormat(yMax * f)}
            </text>
          </g>
        );
      })}
      <text x={PL} y={H - 8} fontSize={11} fill={C.muted}>
        {`step 0`}
      </text>
      <text x={W - PR} y={H - 8} fontSize={11} fill={C.muted} textAnchor="end">
        {`step ${Math.round(xMax)}`}
      </text>
      <text x={W / 2} y={H - 8} fontSize={11} fill={C.muted} textAnchor="middle">
        {yLabel}
      </text>
      {series.map((s) => {
        const shown = s.pts.filter((p) => p.x <= xMax * reveal + 1e-9);
        if (shown.length === 0) return null;
        const d = shown
          .map((p) => {
            const { px, py } = toXY(p, xMax, yMax);
            return `${px.toFixed(1)},${py.toFixed(1)}`;
          })
          .join(" ");
        return (
          <polyline
            key={s.label}
            points={d}
            fill="none"
            stroke={s.color}
            strokeWidth={s.width ?? 2.5}
            strokeLinejoin="round"
          />
        );
      })}
      {dot !== undefined
        ? series.map((s) => {
            if (s.pts.length === 0) return null;
            const x = dot * xMax;
            let best = s.pts[0];
            for (const p of s.pts) if (Math.abs(p.x - x) < Math.abs(best.x - x)) best = p;
            const { px, py } = toXY(best, xMax, yMax);
            return <circle key={s.label} cx={px} cy={py} r={5} fill={s.color} stroke={C.panel} />;
          })
        : null}
      {extra}
    </svg>
  );
}

function Legend({ items }: { items: Array<{ label: string; color: string }> }) {
  return (
    <g>
      {items.map((it, i) => (
        <g key={it.label} transform={`translate(${PL + 8}, ${PT + 6 + i * 16})`}>
          <rect width={12} height={4} y={4} fill={it.color} />
          <text x={18} y={11} fontSize={11} fill={C.ink}>
            {it.label}
          </text>
        </g>
      ))}
    </g>
  );
}

/** Car position (0..1 of the road) for a gentle start, cruise and brake into the spot. */
function gentlePos(u: number): number {
  const a = 0.25;
  const b = 0.7;
  const v = (x: number) => (x < a ? x / a : x > b ? (1 - x) / (1 - b) : 1);
  const n = 60;
  let total = 0;
  let upTo = 0;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n;
    total += v(x);
    if (x <= u) upTo += v(x);
  }
  return upTo / total;
}

function Car({ x, y, color, label }: { x: number; y: number; color: string; label: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={0} y={0} width={70} height={22} rx={5} fill={color} />
      <rect x={16} y={-12} width={34} height={14} rx={4} fill={color} />
      <circle cx={16} cy={24} r={7} fill={C.ink} />
      <circle cx={54} cy={24} r={7} fill={C.ink} />
      <text x={35} y={-18} textAnchor="middle" fontSize={12} fill={C.ink}>
        {label}
      </text>
    </g>
  );
}

function BigPicture({ t }: { t: number }) {
  const road0 = 40;
  const spot = 470;
  const u = ease(span(t, 0.05, 0.95));
  const gentle = gentlePos(u);
  const fast = span(t, 0.05, 0.95);
  return (
    <svg viewBox="0 0 640 300" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {[0, 1].map((lane) => (
        <g key={lane}>
          <line
            x1={20}
            x2={620}
            y1={100 + lane * 110}
            y2={100 + lane * 110}
            stroke={C.hair}
            strokeDasharray="8 6"
          />
          <line
            x1={20}
            x2={620}
            y1={160 + lane * 110 - 10}
            y2={160 + lane * 110 - 10}
            stroke={C.grid}
          />
        </g>
      ))}
      <rect
        x={spot}
        y={62}
        width={90}
        height={42}
        fill="none"
        stroke={C.ok}
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      <text x={spot + 45} y={56} textAnchor="middle" fontSize={11} fill={C.ok}>
        the best place (parking spot)
      </text>
      <rect
        x={spot}
        y={172}
        width={90}
        height={42}
        fill="none"
        stroke={C.ok}
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      <Car x={lerp(road0, spot + 10, gentle)} y={74} color={C.accent} label="eases in, brakes" />
      <Car x={lerp(road0, 600, fast)} y={184} color={C.muted} label="floors it all the way" />
      <text x={20} y={30} fontSize={13} fill={C.accent}>
        Warm-up then decay: gentle start, smooth stop
      </text>
      <text x={20} y={150} fontSize={13} fill={C.muted}>
        Flat or hot rate: the same big push the whole way
      </text>
      {fast > 0.8 ? (
        <text x={600} y={246} textAnchor="end" fontSize={12} fill={C.danger}>
          Drives past the spot and keeps bouncing around it
        </text>
      ) : null}
    </svg>
  );
}

interface Data {
  lr: Array<Pt[]>;
  loss: Array<Pt[]>;
  hasReal: boolean;
  lrReal: boolean;
  total: number;
}

function buildData(lab: LabLesson | null): Data {
  const results = lab?.results ?? [];
  const picked = [0, 1, 2].map((i) => pick(results, i));
  const hasReal = picked.some((r) => r && (r.lines.length > 0 || r.summary));
  const realLr = picked.map(lrSeries);
  const lrReal = hasReal && realLr.some((s) => s.length >= 2);
  const realLoss = picked.map((r) => (r ? lossSeries(r).train : []));
  const lossReal = hasReal && realLoss.some((s) => s.length >= 1);
  let total = 0;
  for (const r of picked)
    for (const l of r?.lines ?? []) total = Math.max(total, l.total_steps, l.step);
  if (!lrReal && !lossReal) total = 100;
  if (total <= 0) total = 100;
  return {
    lr: lrReal ? realLr : [0, 1, 2].map(exampleLr),
    loss: lossReal ? realLoss : [0, 1, 2].map(exampleLoss),
    hasReal,
    lrReal,
    total,
  };
}

function maxOf(series: Pt[][]): number {
  let m = 0;
  for (const s of series) for (const p of s) m = Math.max(m, p.y);
  return m > 0 ? m : 1;
}

/** The step of the first rise to the peak of the warm-up variant (the ramp), as an index range. */
function rampEnd(pts: Pt[]): number {
  let peak = 0;
  for (let i = 0; i < pts.length; i++) if (pts[i].y > pts[peak].y * 1.0001) peak = i;
  return peak;
}

function Animation({ lab, live }: StepAnimProps) {
  const data = buildData(lab);
  const results = lab?.results ?? [];
  const picked = [0, 1, 2].map((i) => pick(results, i));
  const lv = labLive(lab);
  const hasSummaries = picked.some((r) => r?.summary);
  const example = !data.hasReal;

  const lrMax = maxOf(data.lr) * 1.1;
  const lossMax = maxOf(data.loss) * 1.1;

  const series = (kind: "lr" | "loss", width?: number) =>
    [0, 1, 2].map((i) => ({
      pts: kind === "lr" ? data.lr[i] : data.loss[i],
      color: COLORS[i],
      label: LABELS[i],
      width,
    }));

  const lr0 = data.lr[0];
  const peakIdx = rampEnd(lr0);
  const ramp = lr0.slice(0, peakIdx + 1);

  // The early spike: the highest early training loss across the variants.
  let spike: { pt: Pt; index: number } | null = null;
  data.loss.forEach((pts, i) => {
    const early = pts.filter((p) => p.x <= data.total * 0.3);
    for (const p of early) if (!spike || p.y > spike.pt.y) spike = { pt: p, index: i };
  });
  const spikeNow = spike as { pt: Pt; index: number } | null;

  const first = picked.map((r) => r?.summary?.train_loss_first ?? null);
  const after = picked.map((r) => r?.summary?.dev_loss_after ?? null);
  const barMax =
    Math.max(
      1,
      ...first.filter((v): v is number => v !== null),
      ...after.filter((v): v is number => v !== null),
    ) * 1.1;

  const liveText = lv.running
    ? `Live now: ${picked.find((r) => r?.name === lv.variant)?.label ?? lv.variant ?? "a variant"}, step ${lv.step} of ${lv.total}${lv.loss !== null ? `, loss ${num(lv.loss, 2)}` : ""}.`
    : null;

  const lrFacts = data.lrReal
    ? `Peak learning rate: warm-up ${fmtLr(maxOf([data.lr[0]]))}, flat ${fmtLr(maxOf([data.lr[1]]))}, high start ${fmtLr(maxOf([data.lr[2]]))}.`
    : "The shapes are examples of a schedule: ramp up then down, flat, and a higher flat rate.";

  return (
    <AnimStage
      stepId="c16"
      title="How the learning rate changes during a run"
      live={live}
      liveScene={2}
      example={example}
      height={380}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Two cars drive to a parking spot. The orange one speeds up gently and brakes at the end, so it stops in the spot. The grey one keeps the same big push, so it drives past. Training works the same way.",
        },
        {
          title: "The schedule",
          caption:
            "The learning rate for every step. The orange ramp is the warm-up: it starts at 0 and climbs, then it shrinks towards 0. The flat lines never change.",
        },
        {
          title: "Under the hood",
          caption:
            "The training loss of each variant. Without a warm-up the first steps are the noisiest, so look for the early jump (circled in orange).",
          ms: 7000,
        },
        {
          title: "Your numbers",
          caption:
            "The loss at the first step and the dev loss after training, per variant. The smaller the dev loss, the better the model settled.",
        },
      ]}
      facts={
        <>
          {liveText ? <p>{liveText}</p> : null}
          <p>{lrFacts}</p>
          {hasSummaries ? (
            <p>
              {picked
                .map(
                  (_r, i) =>
                    `${LABELS[i]}: first loss ${num(first[i])}, dev loss after ${num(after[i])}`,
                )
                .join("; ")}
              .
            </p>
          ) : (
            <p>Run the lesson to see the first loss and the dev loss of each variant.</p>
          )}
        </>
      }
    >
      {({ scene, t }) => {
        if (scene === 0) return <BigPicture t={t} />;
        if (scene === 1) {
          const dot = ease(span(t, 0.1, 0.9));
          return (
            <Chart
              series={series("lr")}
              xMax={data.total}
              yMax={lrMax}
              yLabel="learning rate over the steps"
              dot={dot}
              yFormat={fmtLr}
              extra={
                <>
                  <polyline
                    points={ramp
                      .map((p) => {
                        const { px, py } = toXY(p, data.total, lrMax);
                        return `${px.toFixed(1)},${py.toFixed(1)}`;
                      })
                      .join(" ")}
                    fill="none"
                    stroke={C.accent}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  {ramp.length > 0 ? (
                    <text
                      x={toXY(ramp[ramp.length - 1], data.total, lrMax).px + 8}
                      y={toXY(ramp[ramp.length - 1], data.total, lrMax).py - 10}
                      fontSize={12}
                      fill={C.accent}
                    >
                      warm-up ramp
                    </text>
                  ) : null}
                  <Legend items={LABELS.map((label, i) => ({ label, color: COLORS[i] }))} />
                </>
              }
            />
          );
        }
        if (scene === 2) {
          const reveal = live ? 1 : ease(span(t, 0.05, 0.9));
          const sp = spikeNow;
          const spikePos = sp ? toXY(sp.pt, data.total, lossMax) : null;
          return (
            <Chart
              series={series("loss")}
              xMax={data.total}
              yMax={lossMax}
              yLabel="training loss"
              reveal={reveal}
              yFormat={(v) => num(v, 1)}
              extra={
                <>
                  {sp && spikePos && reveal > clamp01(sp.pt.x / data.total) ? (
                    <>
                      <circle
                        cx={spikePos.px}
                        cy={spikePos.py}
                        r={13}
                        fill="none"
                        stroke={C.accent}
                        strokeWidth={3}
                      />
                      <text x={spikePos.px + 18} y={spikePos.py + 4} fontSize={12} fill={C.accent}>
                        {`early spike: ${num(sp.pt.y, 2)} at step ${sp.pt.x}`}
                      </text>
                    </>
                  ) : null}
                  <Legend items={LABELS.map((label, i) => ({ label, color: COLORS[i] }))} />
                  {liveText ? (
                    <text x={W - PR} y={PT + 12} textAnchor="end" fontSize={12} fill={C.accent}>
                      {liveText}
                    </text>
                  ) : null}
                </>
              }
            />
          );
        }
        const grow = ease(span(t, 0.05, 0.7));
        const bw = 36;
        return (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid meet"
          >
            {[0, 1, 2].map((i) => {
              const gx = 70 + i * 190;
              const f = first[i];
              const a = after[i];
              const h = (v: number) => (v / barMax) * 200 * grow;
              return (
                <g key={i}>
                  {f !== null ? (
                    <>
                      <rect
                        x={gx}
                        y={240 - h(f)}
                        width={bw}
                        height={h(f)}
                        fill={COLORS[i]}
                        opacity={0.45}
                      />
                      <text
                        x={gx + bw / 2}
                        y={232 - h(f)}
                        textAnchor="middle"
                        fontSize={12}
                        fill={C.ink}
                      >
                        {num(f)}
                      </text>
                    </>
                  ) : null}
                  {a !== null ? (
                    <>
                      <rect
                        x={gx + bw + 6}
                        y={240 - h(a)}
                        width={bw}
                        height={h(a)}
                        fill={i === 0 ? C.accent : COLORS[i]}
                      />
                      <text
                        x={gx + bw + 6 + bw / 2}
                        y={232 - h(a)}
                        textAnchor="middle"
                        fontSize={12}
                        fill={C.ink}
                      >
                        {num(a)}
                      </text>
                    </>
                  ) : null}
                  {f === null && a === null ? (
                    <text x={gx + bw} y={150} textAnchor="middle" fontSize={11} fill={C.muted}>
                      waiting for this variant
                    </text>
                  ) : null}
                  <text x={gx + bw + 3} y={262} textAnchor="middle" fontSize={11} fill={C.ink}>
                    {LABELS[i]}
                  </text>
                </g>
              );
            })}
            <line x1={50} x2={W - 20} y1={240} y2={240} stroke={C.hair} />
            <text x={60} y={22} fontSize={12} fill={C.muted}>
              pale bar: loss at the first step. solid bar: dev loss after training
            </text>
          </svg>
        );
      }}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
  guessReveal: (results, options) => {
    if (!allEnded(results) || options.length === 0) return null;
    const [base, flat, hot] = [0, 1, 2].map((i) => pick(results, i)?.summary ?? null);
    const pickOpt = (i: number) => options[Math.min(i, options.length - 1)];
    if (!base || !hot)
      return {
        right: pickOpt(0),
        why: "The hot start spikes early and may end worse than the warm-up run.",
      };
    const hotFirst = hot.train_loss_first ?? Infinity;
    const baseFirst = base.train_loss_first ?? Infinity;
    const worse = (hot.dev_loss_after ?? 0) > (base.dev_loss_after ?? 0) || hotFirst > baseFirst;
    const better = (hot.dev_loss_after ?? 0) < (base.dev_loss_after ?? 0) && hotFirst <= baseFirst;
    const right = pickOpt(better ? 1 : 0);
    const flatText = flat
      ? ` The flat rate with no warm-up ended at ${num(flat.dev_loss_after, 2)}.`
      : "";
    const why = `The warm-up run ended at a dev loss of ${num(base.dev_loss_after, 2)}, the high start with no warm-up at ${num(hot.dev_loss_after, 2)}.${flatText} The high start began with a training loss of ${num(hotFirst, 2)} against ${num(baseFirst, 2)}. ${worse ? "At the first steps the optimizer knows nothing, so a big step in a bad direction damages the model early, and the run may end worse." : "On this small run the damage did not show, but the early steps are still the riskiest ones."}`;
    return { right, why };
  },
};
export default stepModule;
