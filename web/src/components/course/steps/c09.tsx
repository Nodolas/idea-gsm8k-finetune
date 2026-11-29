/**
 * Step c09's "See it" animation: epochs and overfitting (lab lesson l03; AC12.5.14–AC12.5.16).
 *
 * Scene 1 re-reads flashcards, scene 2 draws the two curves, scene 3 the real curves per variant
 * (growing live), scene 4 the numbers: best dev loss against the last one, the overfit gap.
 */
import {
  AnimStage,
  C,
  SERIES,
  allEnded,
  clamp01,
  ease,
  labLive,
  lossSeries,
  num,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabLesson, LabVariantResult } from "@/lib/api";

const GAP = 0.05;
type Pt = { x: number; y: number };

interface Row {
  name: string;
  label: string;
  train: Pt[];
  dev: Pt[];
  xMax: number;
  best: number | null;
  bestStep: number | null;
  last: number | null;
  trainLast: number | null;
}

/** Made-up curves for when no run exists: 64 problems repeated overfit, 768 once do not. */
function exampleRows(): Row[] {
  const mk = (name: string, label: string, overfit: boolean): Row => {
    const train: Pt[] = [];
    const dev: Pt[] = [];
    for (let s = 0; s <= 48; s += 4) {
      const u = s / 48;
      train.push({
        x: s,
        y: overfit ? 0.35 + 2.05 * Math.exp(-4 * u) : 1.55 + 0.85 * Math.exp(-3 * u),
      });
      dev.push({
        x: s,
        y: overfit ? 1.7 + 0.7 * Math.exp(-9 * u) + 1.0 * u * u : 1.62 + 0.7 * Math.exp(-3 * u),
      });
    }
    return rowOf({ name, label, lines: [], summary: null }, train, dev, 48);
  };
  return [
    mk("few-many", "64 problems, 12 epochs", true),
    mk("many-once", "768 problems, 1 epoch", false),
  ];
}

function rowOf(r: LabVariantResult, train: Pt[], dev: Pt[], xMax: number): Row {
  const s = r.summary;
  const minDev = dev.reduce<Pt | null>((a, p) => (a === null || p.y < a.y ? p : a), null);
  return {
    name: r.name,
    label: r.label,
    train,
    dev,
    xMax,
    best: s?.dev_loss_best ?? minDev?.y ?? null,
    bestStep: s?.dev_loss_best_step ?? minDev?.x ?? null,
    last: s?.dev_loss_after ?? dev[dev.length - 1]?.y ?? null,
    trainLast: s?.train_loss_last ?? train[train.length - 1]?.y ?? null,
  };
}

function rowsFrom(lab: LabLesson | null): { rows: Row[]; example: boolean } {
  const results = lab?.results ?? [];
  const rows = results
    .map((r) => {
      const { train, dev } = lossSeries(r);
      const xMax = Math.max(
        1,
        r.summary?.steps ?? 0,
        ...r.lines.map((l) => l.total_steps),
        ...r.lines.map((l) => l.step),
      );
      return rowOf(r, train, dev, xMax);
    })
    .filter((r) => r.train.length > 0 || r.dev.length > 0);
  return rows.length > 0 ? { rows, example: false } : { rows: exampleRows(), example: true };
}

const gapOf = (r: Row) => (r.best !== null && r.last !== null ? r.last - r.best : null);

function Chart({
  x0,
  y0,
  w,
  h,
  row,
  color,
  frac,
  yMin,
  yMax,
  showGap,
  label,
  bestColor,
}: {
  x0: number;
  y0: number;
  w: number;
  h: number;
  row: Row;
  color: string;
  frac: number;
  yMin: number;
  yMax: number;
  showGap: boolean;
  label: string;
  bestColor: string;
}) {
  const px = (x: number) => x0 + 34 + (x / row.xMax) * (w - 44);
  const py = (y: number) => y0 + 22 + (1 - (y - yMin) / (yMax - yMin || 1)) * (h - 52);
  const lim = frac * row.xMax;
  const tr = row.train.filter((p) => p.x <= lim + 1e-9);
  const dv = row.dev.filter((p) => p.x <= lim + 1e-9);
  const pts = (a: Pt[]) => a.map((p) => `${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(" ");
  const trainAt = (x: number) => {
    if (row.train.length === 0) return null;
    let best = row.train[0];
    for (const p of row.train) if (Math.abs(p.x - x) < Math.abs(best.x - x)) best = p;
    return best.y;
  };
  const gapPts =
    showGap && dv.length >= 2
      ? [
          ...dv.map((p) => `${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`),
          ...[...dv]
            .reverse()
            .map((p) => `${px(p.x).toFixed(1)},${py(trainAt(p.x) ?? p.y).toFixed(1)}`),
        ].join(" ")
      : null;
  const showBest = row.best !== null && row.bestStep !== null && row.bestStep <= lim + 1e-9;
  return (
    <g>
      <text x={x0 + 34} y={y0 + 12} fontSize={12} fontWeight={600} fill={color}>
        {label}
      </text>
      <line x1={px(0)} y1={py(yMin)} x2={px(row.xMax)} y2={py(yMin)} stroke={C.hair} />
      <line x1={px(0)} y1={py(yMin)} x2={px(0)} y2={py(yMax)} stroke={C.hair} />
      <text x={x0 + 30} y={py(yMax) + 4} fontSize={11} textAnchor="end" fill={C.muted}>
        {num(yMax, 1)}
      </text>
      <text x={x0 + 30} y={py(yMin) + 4} fontSize={11} textAnchor="end" fill={C.muted}>
        {num(yMin, 1)}
      </text>
      <text
        x={px(row.xMax)}
        y={py(yMin) + 15}
        fontSize={11}
        textAnchor="end"
        fill={C.muted}
      >{`step ${row.xMax}`}</text>
      {gapPts ? <polygon points={gapPts} fill={C.danger} opacity={0.18} /> : null}
      {tr.length > 1 ? (
        <polyline
          points={pts(tr)}
          fill="none"
          stroke={C.muted}
          strokeWidth={2}
          strokeDasharray="5 3"
        />
      ) : null}
      {dv.length > 1 ? (
        <polyline points={pts(dv)} fill="none" stroke={color} strokeWidth={2.5} />
      ) : null}
      {dv.map((p) => (
        <circle key={`d${p.x}`} cx={px(p.x)} cy={py(p.y)} r={3} fill={color} />
      ))}
      {tr.length === 1 ? <circle cx={px(tr[0].x)} cy={py(tr[0].y)} r={3} fill={C.muted} /> : null}
      {showBest && row.best !== null && row.bestStep !== null ? (
        <g>
          <line
            x1={px(row.bestStep)}
            y1={py(yMin)}
            x2={px(row.bestStep)}
            y2={py(row.best)}
            stroke={bestColor}
            strokeDasharray="3 3"
          />
          <circle
            cx={px(row.bestStep)}
            cy={py(row.best)}
            r={6}
            fill="none"
            stroke={bestColor}
            strokeWidth={2.5}
          />
          <text
            x={px(row.bestStep)}
            y={py(row.best) - 10}
            fontSize={11}
            textAnchor="middle"
            fontWeight={600}
            fill={bestColor}
          >
            {`best step ${row.bestStep}`}
          </text>
        </g>
      ) : null}
    </g>
  );
}

function Legend({ y }: { y: number }) {
  return (
    <g fontSize={11} fill={C.muted}>
      <line x1={20} y1={y} x2={46} y2={y} stroke={C.muted} strokeWidth={2} strokeDasharray="5 3" />
      <text x={52} y={y + 4}>
        training loss (seen problems)
      </text>
      <line x1={250} y1={y} x2={276} y2={y} stroke={SERIES[1]} strokeWidth={2.5} />
      <text x={282} y={y + 4}>
        dev loss (new problems)
      </text>
      <rect x={450} y={y - 6} width={20} height={12} fill={C.danger} opacity={0.25} />
      <text x={476} y={y + 4}>
        gap
      </text>
    </g>
  );
}

function Cards({ t }: { t: number }) {
  const passes = 3;
  const pass = Math.min(passes - 1, Math.floor(t * passes));
  const inPass = clamp01(t * passes - pass);
  const progress = t * passes;
  const understand = (u: number) =>
    0.2 + 0.7 * Math.min(1, u / 1.2) - 0.35 * clamp01((u - 1.4) / 1.6);
  const remember = 0.1 + 0.85 * clamp01(progress / 3);
  return (
    <svg
      viewBox="0 0 700 360"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
    >
      <text x={20} y={26} fontSize={13} fontWeight={600} fill={C.ink}>
        A student re-reads the same flashcards
      </text>
      {Array.from({ length: 6 }, (_, i) => {
        const glow = clamp01(progress - 1 - i * 0.08);
        const x = 24 + i * 108;
        return (
          <g key={i}>
            <rect
              x={x}
              y={50}
              width={92}
              height={70}
              rx={6}
              fill={C.panel}
              stroke={glow > 0.3 ? C.accent : C.hair}
              strokeWidth={glow > 0.3 ? 2.5 : 1}
            />
            <text
              x={x + 46}
              y={78}
              fontSize={12}
              textAnchor="middle"
              fill={C.muted}
            >{`problem ${i + 1}`}</text>
            <text
              x={x + 46}
              y={104}
              fontSize={14}
              fontWeight={700}
              textAnchor="middle"
              fill={C.accent}
              opacity={glow}
            >{`answer ${i + 1}`}</text>
          </g>
        );
      })}
      <text
        x={20}
        y={150}
        fontSize={12}
        fill={C.muted}
      >{`Pass ${pass + 1} of ${passes}${pass >= 1 ? ": the answers are being memorised" : ": first understanding the method"}`}</text>
      <rect x={20} y={160 + 0} width={660} height={1} fill={C.hair} />
      <text x={20} y={196} fontSize={12} fill={C.ink}>
        Remembers these exact cards
      </text>
      <rect x={250} y={182} width={420} height={18} rx={3} fill={C.panel} stroke={C.hair} />
      <rect x={250} y={182} width={420 * remember} height={18} rx={3} fill={C.muted} />
      <text x={20} y={246} fontSize={12} fontWeight={600} fill={C.accent}>
        Understands a new problem
      </text>
      <rect x={250} y={232} width={420} height={18} rx={3} fill={C.panel} stroke={C.hair} />
      <rect
        x={250}
        y={232}
        width={420 * clamp01(understand(progress))}
        height={18}
        rx={3}
        fill={C.accent}
      />
      <text x={20} y={310} fontSize={12} fill={C.ink}>
        {inPass > 0.5 || pass > 0
          ? "Re-reading helps at first, then it only memorises: that is overfitting."
          : "Reading the cards once teaches the method."}
      </text>
    </svg>
  );
}

function Concept({ t }: { t: number }) {
  const n = 40;
  const trainF = (u: number) => 0.3 + 2.1 * Math.exp(-4 * u);
  const devF = (u: number) => 1.5 + 0.9 * Math.exp(-9 * u) + 1.1 * u * u;
  const all = Array.from({ length: n + 1 }, (_, i) => i / n);
  let bi = 0;
  all.forEach((u, i) => {
    if (devF(u) < devF(all[bi])) bi = i;
  });
  const frac = ease(span(t, 0, 0.75));
  const X = (u: number) => 70 + u * 590;
  const Y = (v: number) => 300 - ((v - 0.2) / 2.4) * 240;
  const shown = all.filter((u) => u <= frac);
  const d = (f: (u: number) => number) =>
    shown.map((u) => `${X(u).toFixed(1)},${Y(f(u)).toFixed(1)}`).join(" ");
  const bu = all[bi];
  const gap =
    shown.length > 1
      ? `${shown.map((u) => `${X(u).toFixed(1)},${Y(devF(u)).toFixed(1)}`).join(" ")} ${[...shown]
          .reverse()
          .map((u) => `${X(u).toFixed(1)},${Y(trainF(u)).toFixed(1)}`)
          .join(" ")}`
      : null;
  const markOn = span(t, 0.7, 0.9);
  return (
    <svg
      viewBox="0 0 700 360"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
    >
      <Legend y={20} />
      <line x1={70} y1={300} x2={660} y2={300} stroke={C.hair} />
      <line x1={70} y1={60} x2={70} y2={300} stroke={C.hair} />
      <text x={660} y={322} fontSize={11} textAnchor="end" fill={C.muted}>
        more training, same problems again
      </text>
      <text x={64} y={64} fontSize={11} textAnchor="end" fill={C.muted}>
        loss
      </text>
      {gap ? <polygon points={gap} fill={C.danger} opacity={0.18} /> : null}
      <polyline
        points={d(trainF)}
        fill="none"
        stroke={C.muted}
        strokeWidth={2.5}
        strokeDasharray="6 4"
      />
      <polyline points={d(devF)} fill="none" stroke={SERIES[1]} strokeWidth={3} />
      <g opacity={markOn}>
        <line
          x1={X(bu)}
          y1={300}
          x2={X(bu)}
          y2={Y(devF(bu))}
          stroke={C.accent}
          strokeDasharray="4 3"
          strokeWidth={2}
        />
        <circle cx={X(bu)} cy={Y(devF(bu))} r={8} fill="none" stroke={C.accent} strokeWidth={3} />
        <text
          x={X(bu)}
          y={Y(devF(bu)) - 16}
          fontSize={13}
          fontWeight={700}
          textAnchor="middle"
          fill={C.accent}
        >
          best step: keep this checkpoint
        </text>
        <text x={X(0.82)} y={Y(devF(0.82)) - 12} fontSize={12} fill={C.danger} fontWeight={600}>
          overfitting: the gap grows
        </text>
      </g>
    </svg>
  );
}

function Real({
  rows,
  t,
  live,
  running,
  step,
  total,
}: {
  rows: Row[];
  t: number;
  live: boolean;
  running: string | null;
  step: number;
  total: number;
}) {
  const all = rows.flatMap((r) => [...r.train, ...r.dev].map((p) => p.y));
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const yMin = Math.max(0, Math.floor(lo * 10) / 10 - 0.1);
  const yMax = Math.ceil(hi * 10) / 10 + 0.1;
  const w = 700 / rows.length;
  const frac = live ? 1 : ease(span(t, 0, 0.8));
  return (
    <svg
      viewBox="0 0 700 360"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
    >
      <Legend y={16} />
      {rows.map((r, i) => (
        <Chart
          key={r.name}
          x0={i * w}
          y0={30}
          w={w}
          h={300}
          row={r}
          color={
            SERIES[i % SERIES.length] === C.accent ? SERIES[1] : SERIES[(i + 1) % SERIES.length]
          }
          frac={frac}
          yMin={yMin}
          yMax={yMax}
          showGap={!live || running !== r.name}
          label={r.label}
          bestColor={C.accent}
        />
      ))}
      <text x={20} y={350} fontSize={12} fill={C.ink}>
        {live
          ? `Training ${running ?? "…"}: step ${step} of ${total || "?"}`
          : "Dashed: training loss. Solid: dev loss. Orange ring: the dev-loss minimum."}
      </text>
    </svg>
  );
}

function Numbers({ rows, t }: { rows: Row[]; t: number }) {
  const hi = Math.max(0.1, ...rows.flatMap((r) => [r.best ?? 0, r.last ?? 0]));
  const rowH = Math.min(120, 290 / rows.length);
  return (
    <svg
      viewBox="0 0 700 360"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
    >
      <text x={20} y={22} fontSize={12} fill={C.muted}>
        Best dev loss against dev loss at the end
      </text>
      {rows.map((r, i) => {
        const y = 40 + i * rowH;
        const e = ease(span(t, i * 0.1, 0.6 + i * 0.1));
        const sc = (v: number | null) => (v === null ? 0 : (v / hi) * 380 * e);
        const gap = gapOf(r);
        const over = gap !== null && gap > GAP;
        return (
          <g key={r.name}>
            <text x={20} y={y + 12} fontSize={12} fontWeight={600} fill={C.ink}>
              {r.label}
            </text>
            <rect x={20} y={y + 22} width={sc(r.best)} height={16} rx={2} fill={C.accent} />
            <text
              x={28 + sc(r.best)}
              y={y + 35}
              fontSize={12}
              fill={C.ink}
            >{`best ${num(r.best, 3)} at step ${r.bestStep ?? "–"}`}</text>
            <rect
              x={20}
              y={y + 44}
              width={sc(r.last)}
              height={16}
              rx={2}
              fill={over ? C.danger : C.muted}
            />
            <text
              x={28 + sc(r.last)}
              y={y + 57}
              fontSize={12}
              fill={C.ink}
            >{`last ${num(r.last, 3)}`}</text>
            <text x={20} y={y + 78} fontSize={12} fontWeight={600} fill={over ? C.danger : C.ok}>
              {gap === null
                ? "no dev loss yet"
                : over
                  ? `overfit gap ${num(gap, 3)}: later training only hurt`
                  : `gap ${num(gap, 3)}: no overfitting`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Animation({ lab, live }: StepAnimProps) {
  const { rows, example } = rowsFrom(lab);
  const ll = labLive(lab);
  const facts = rows.map((r) => {
    const g = gapOf(r);
    return `${r.label}: best dev loss ${num(r.best, 3)} at step ${r.bestStep ?? "–"}, last ${num(r.last, 3)}${g !== null ? `, gap ${num(g, 3)}` : ""}.`;
  });
  return (
    <AnimStage
      stepId="c09"
      title="Epochs and overfitting"
      live={live}
      liveScene={2}
      example={example}
      height={400}
      scenes={[
        {
          title: "The big picture",
          caption:
            "A student who re-reads the same flashcards first learns the method, then just memorises the card answers, which does not help on new problems.",
        },
        {
          title: "Two curves",
          caption:
            "Training loss keeps falling; dev loss falls, reaches a minimum (the orange best step) and then rises. The shaded gap is the overfitting.",
        },
        {
          title: "Real curves",
          caption:
            "The loss curves of each variant from the run, dashed for training, solid for dev; the orange ring is the dev-loss minimum.",
          ms: 8000,
        },
        {
          title: "Your numbers",
          caption:
            "Best dev loss against the last dev loss per variant. A gap above 0.05 counts as overfitting.",
        },
      ]}
      facts={
        <ul>
          {facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      }
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Cards t={t} />
        ) : scene === 1 ? (
          <Concept t={t} />
        ) : scene === 2 ? (
          <Real
            rows={rows}
            t={t}
            live={live && ll.running}
            running={ll.variant}
            step={ll.step}
            total={ll.total}
          />
        ) : (
          <Numbers rows={rows} t={t} />
        )
      }
    </AnimStage>
  );
}

function guessReveal(results: LabVariantResult[], options: string[]) {
  if (!allEnded(results) || options.length < 3) return null;
  const few = results.find((r) => r.name === "few-many") ?? results[0];
  const many = results.find((r) => r.name === "many-once") ?? results[results.length - 1];
  const f = few.summary;
  const m = many.summary;
  const fl = f?.dev_loss_after ?? null;
  const ml = m?.dev_loss_after ?? null;
  let idx = 2;
  if (fl !== null && ml !== null) idx = Math.abs(fl - ml) < GAP ? 0 : ml < fl ? 2 : 1;
  const gap = f?.dev_loss_best != null && fl !== null ? fl - f.dev_loss_best : null;
  const first = `The 64 repeated problems ended at dev loss ${num(fl, 3)} (training loss ${num(f?.train_loss_last, 3)}), the 768 different ones at ${num(ml, 3)}.`;
  const second =
    gap !== null && gap > GAP
      ? `The repeated run's best dev loss was ${num(f?.dev_loss_best, 3)} at step ${f?.dev_loss_best_step ?? "–"}, ${num(gap, 3)} lower than its final value, so it overfit: the model memorised those problems.`
      : `The repeated run's best dev loss was ${num(f?.dev_loss_best, 3)} at step ${f?.dev_loss_best_step ?? "–"}, close to its final value, so overfitting was mild here.`;
  return {
    right: options[idx],
    why: `${first} ${second} Different problems keep teaching something new, repeated ones teach less each time.`,
  };
}

const stepModule: StepModule = { Animation, guessReveal };
export default stepModule;
