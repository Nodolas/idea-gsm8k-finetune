/**
 * Step c10 "How much data": more examples help, with diminishing returns, and each costs time
 * (AC12.5.14, AC12.5.15, AC12.5.16). Data: the lab lesson l04's summaries (training examples, dev
 * loss after, minutes) and metrics lines.
 */
import {
  AnimStage,
  C,
  SERIES,
  allEnded,
  ease,
  labLive,
  lerp,
  num,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabVariantResult } from "@/lib/api";

interface Pt {
  name: string;
  label: string;
  n: number;
  dev: number;
  before: number;
  minutes: number;
}

const EXAMPLE: Pt[] = [
  { name: "e1", label: "200 problems", n: 200, dev: 2.3, before: 3, minutes: 2 },
  { name: "e2", label: "800 problems", n: 800, dev: 1.95, before: 3, minutes: 8 },
  { name: "e3", label: "1,600 problems", n: 1600, dev: 1.8, before: 3, minutes: 16 },
];

const fmtN = (n: number) => n.toLocaleString("en-US");

function examplesOf(r: LabVariantResult, index: number): number {
  const cfg = r.summary?.config?.["train_examples"];
  if (typeof cfg === "number" && cfg > 0) return cfg;
  const m = /(\d+)/.exec(r.name);
  if (m && Number(m[1]) > 0) return Number(m[1]);
  return [200, 800, 1600][index] ?? 200 * (index + 1);
}

/** The variants that have a summary with a usable dev loss, sorted by training examples. */
export function pointsOf(results: LabVariantResult[]): Pt[] {
  const pts: Pt[] = [];
  results.forEach((r, i) => {
    const s = r.summary;
    if (!s || s.dev_loss_after === null || !Number.isFinite(s.dev_loss_after)) return;
    pts.push({
      name: r.name,
      label: r.label,
      n: examplesOf(r, i),
      dev: s.dev_loss_after,
      before: s.dev_loss_before ?? s.dev_loss_after,
      minutes: s.seconds / 60,
    });
  });
  return pts.sort((a, b) => a.n - b.n);
}

const W = 640;
const H = 340;

function Axis({
  x0,
  y0,
  x1,
  y1,
  xl,
  yl,
}: {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  xl: string;
  yl: string;
}) {
  return (
    <g>
      <line x1={x0} y1={y1} x2={x1} y2={y1} stroke={C.hair} />
      <line x1={x0} y1={y0} x2={x0} y2={y1} stroke={C.hair} />
      <text x={(x0 + x1) / 2} y={H - 6} fill={C.muted} fontSize={12} textAnchor="middle">
        {xl}
      </text>
      <text
        x={14}
        y={(y0 + y1) / 2}
        fill={C.muted}
        fontSize={12}
        textAnchor="middle"
        transform={`rotate(-90 14 ${(y0 + y1) / 2})`}
      >
        {yl}
      </text>
    </g>
  );
}

function Animation({ lab, live }: StepAnimProps) {
  const results = lab?.results ?? [];
  const real = pointsOf(results);
  const pts = real.length >= 2 ? real : EXAMPLE;
  const hasSeries = results.some((r) =>
    r.lines.some((l) => l.dev_loss !== null || l.loss !== null),
  );
  const example = real.length < 2 && !hasSeries;
  const lv = labLive(lab);
  const running = lab?.results.find((r) => r.name === lv.variant);

  const devMin = Math.min(...pts.map((p) => p.dev));
  const devMax = Math.max(...pts.map((p) => p.dev), ...pts.map((p) => p.before));
  const ref = Math.max(devMax, devMin + 0.2);
  const learned = (p: Pt) => Math.max(0.05, Math.min(1, (ref - p.dev) / (ref - devMin + 1e-9)));
  const gains = pts.slice(1).map((p, i) => {
    const prev = pts[i];
    return { from: prev, to: p, per100: ((prev.dev - p.dev) / (p.n - prev.n)) * 100 };
  });
  const last = pts[pts.length - 1];
  const first = pts[0];

  // series for scene 3
  const series = (real.length >= 2 || hasSeries ? results : [])
    .map((r, i) => {
      const dev = r.lines
        .filter((l) => l.dev_loss !== null)
        .map((l) => ({ x: l.step, y: l.dev_loss as number }));
      const train = r.lines
        .filter((l) => l.loss !== null)
        .map((l) => ({ x: l.step, y: l.loss as number }));
      const total = r.lines.reduce((m, l) => Math.max(m, l.total_steps), 0);
      return { r, i, pts: dev.length >= 2 ? dev : train, total };
    })
    .filter((s) => s.pts.length >= 1);
  const exSeries = pts.map((p, i) => ({
    r: { name: p.name, label: p.label } as LabVariantResult,
    i,
    total: 10 * (i + 1),
    pts: Array.from({ length: 8 }, (_, k) => ({
      x: ((k + 1) / 8) * 10 * (i + 1),
      y: p.dev + (p.before - p.dev) * Math.exp(-(k + 1) * 0.45),
    })),
  }));
  const drawSeries = series.length > 0 ? series : exSeries;
  const xMax = Math.max(1, ...drawSeries.map((s) => Math.max(s.total, ...s.pts.map((p) => p.x))));
  const ys = drawSeries.flatMap((s) => s.pts.map((p) => p.y));
  const yLo = Math.min(...ys, devMin) - 0.05;
  const yHi = Math.max(...ys) + 0.05;

  const maxMin = Math.max(...pts.map((p) => p.minutes), 0.01);

  const liveText =
    live && lv.running
      ? `Training ${running?.label ?? lv.variant ?? "a variant"}: step ${lv.step} of ${lv.total}${lv.loss !== null ? `, loss ${num(lv.loss, 2)}` : ""}.`
      : null;

  const facts = (
    <>
      {liveText ? <p>{liveText}</p> : null}
      <p>
        {pts
          .map(
            (p) => `${fmtN(p.n)} examples: dev loss ${num(p.dev, 2)} in ${num(p.minutes, 1)} min`,
          )
          .join("; ")}
        .
        {gains.length > 0
          ? ` Gain per extra 100 examples: ${gains.map((g) => num(g.per100, 3)).join(", then ")}.`
          : ""}
      </p>
    </>
  );

  const plot = { x0: 56, x1: W - 24, y0: 24, y1: H - 40 };
  const logX = (n: number) => {
    const a = Math.log(first.n);
    const b = Math.log(last.n);
    return plot.x0 + 20 + ((Math.log(n) - a) / (b - a || 1)) * (plot.x1 - plot.x0 - 60);
  };
  const devY = (v: number) =>
    plot.y0 +
    10 +
    (1 - (v - (devMin - 0.1)) / (ref - devMin + 0.1 || 1)) * (plot.y1 - plot.y0 - 20);

  return (
    <AnimStage
      stepId="c10"
      title="What more training data buys"
      live={live}
      liveScene={2}
      example={example}
      height={380}
      facts={facts}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Buckets of examples of growing size pour into the model. The gauge of what it learned rises fast with the first bucket and barely moves with the last one.",
        },
        {
          title: "Diminishing returns",
          caption:
            "Dev loss after training against the number of examples. Each segment says how much one extra 100 examples gained; the orange part is where the curve flattens.",
        },
        {
          title: "Under the hood",
          caption:
            "The real dev-loss curves of each variant against training steps. More data means more steps, so the longer curves cost more time.",
          ms: 7000,
        },
        {
          title: "Your numbers",
          caption:
            "Minutes of training against dev loss after, one dot per variant: what each extra batch of data costs and what it buys.",
        },
      ]}
    >
      {({ scene, t }) => (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Data size and dev loss"
        >
          {scene === 0 ? (
            <g>
              <rect
                x={400}
                y={110}
                width={150}
                height={110}
                rx={10}
                fill={C.panel}
                stroke={C.hair}
              />
              <text x={475} y={170} fill={C.ink} fontSize={14} textAnchor="middle">
                the model
              </text>
              {pts.map((p, i) => {
                const phase = span(t, i * 0.28, i * 0.28 + 0.3);
                const size =
                  28 +
                  (60 * (Math.log(p.n) - Math.log(first.n))) /
                    (Math.log(last.n) - Math.log(first.n) + 1e-9);
                const bx = 30 + i * 110;
                const isLast = i === pts.length - 1;
                const dots = Math.min(18, Math.round(4 + (p.n / last.n) * 14));
                return (
                  <g key={p.name} opacity={0.35 + 0.65 * ease(span(t, i * 0.28, i * 0.28 + 0.1))}>
                    <rect
                      x={bx}
                      y={100 + (88 - size)}
                      width={size + 20}
                      height={size}
                      rx={6}
                      fill="none"
                      stroke={isLast ? C.accent : C.muted}
                      strokeWidth={isLast ? 2 : 1}
                    />
                    {Array.from({ length: dots }, (_, k) => {
                      const cx = bx + 8 + (k % 5) * ((size + 4) / 5);
                      const cy = 100 + (88 - size) + 8 + Math.floor(k / 5) * 9;
                      const fly = ease(phase);
                      return (
                        <circle
                          key={k}
                          cx={lerp(cx, 410 + (k % 6) * 22, fly)}
                          cy={lerp(cy, 125 + Math.floor(k / 6) * 24, fly)}
                          r={3}
                          fill={isLast ? C.accent : C.muted}
                          opacity={1 - 0.3 * fly}
                        />
                      );
                    })}
                    <text
                      x={bx + (size + 20) / 2}
                      y={206}
                      fill={isLast ? C.accent : C.muted}
                      fontSize={12}
                      textAnchor="middle"
                    >
                      {fmtN(p.n)}
                    </text>
                  </g>
                );
              })}
              <rect x={590} y={50} width={22} height={220} rx={4} fill="none" stroke={C.hair} />
              {pts.map((p, i) => {
                const fill = ease(span(t, i * 0.28 + 0.15, i * 0.28 + 0.4));
                const h = 216 * learned(p);
                return i === pts.length - 1 || fill > 0 ? (
                  <rect
                    key={p.name}
                    x={592}
                    y={268 - lerp(0, h, fill)}
                    width={18}
                    height={lerp(0, h, fill)}
                    fill={i === pts.length - 1 ? C.accent : C.muted}
                    opacity={i === pts.length - 1 ? 0.9 : 0.35}
                  />
                ) : null;
              })}
              <text x={601} y={290} fill={C.muted} fontSize={12} textAnchor="middle">
                learned
              </text>
              <text x={30} y={300} fill={C.ink} fontSize={13}>
                {`Dev loss: ${num(first.dev, 2)} after ${fmtN(first.n)}, ${num(last.dev, 2)} after ${fmtN(last.n)}`}
              </text>
              <text x={30} y={322} fill={C.accent} fontSize={13}>
                The gauge flattens: later buckets add less.
              </text>
            </g>
          ) : null}

          {scene === 1 ? (
            <g>
              <Axis
                {...plot}
                xl="training examples (log scale)"
                yl="dev loss after (lower is better)"
              />
              {pts.map((p) => (
                <text
                  key={`x${p.name}`}
                  x={logX(p.n)}
                  y={plot.y1 + 16}
                  fill={C.muted}
                  fontSize={12}
                  textAnchor="middle"
                >
                  {fmtN(p.n)}
                </text>
              ))}
              {gains.map((g, i) => {
                const p = ease(span(t, i * 0.3, i * 0.3 + 0.3));
                const flat = i === gains.length - 1;
                const x1 = logX(g.from.n);
                const y1 = devY(g.from.dev);
                const x2 = lerp(x1, logX(g.to.n), p);
                const y2 = lerp(y1, devY(g.to.dev), p);
                return (
                  <g key={g.to.name}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={flat ? C.accent : C.muted}
                      strokeWidth={flat ? 3 : 2}
                    />
                    {p > 0.95 ? (
                      <text
                        x={(x1 + x2) / 2 + 8}
                        y={(y1 + y2) / 2 - 10}
                        fill={flat ? C.accent : C.ink}
                        fontSize={12}
                        textAnchor="middle"
                      >
                        {`${num(g.per100, 3)} per extra 100`}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              {pts.map((p, i) => (
                <g
                  key={p.name}
                  opacity={span(t, i * 0.3 - 0.05, i * 0.3 + 0.05) > 0 || i === 0 ? 1 : 0}
                >
                  <circle
                    cx={logX(p.n)}
                    cy={devY(p.dev)}
                    r={6}
                    fill={i === pts.length - 1 ? C.accent : SERIES[(i % 7) + 1]}
                  />
                  <text
                    x={logX(p.n)}
                    y={devY(p.dev) + 22}
                    fill={C.ink}
                    fontSize={12}
                    textAnchor="middle"
                  >
                    {num(p.dev, 2)}
                  </text>
                </g>
              ))}
              <text x={plot.x1} y={plot.y0 + 6} fill={C.accent} fontSize={13} textAnchor="end">
                orange: the flattening part
              </text>
            </g>
          ) : null}

          {scene === 2 ? (
            <g>
              <Axis
                {...plot}
                xl="training step"
                yl={series.length > 0 ? "dev loss" : "dev loss (example)"}
              />
              {drawSeries.map((s) => {
                const grow = live ? 1 : ease(span(t, 0, 0.9));
                const count = Math.max(1, Math.ceil(s.pts.length * grow));
                const shown = s.pts.slice(0, count);
                const isLast = s.i === drawSeries.length - 1;
                const col = isLast ? C.accent : SERIES[(s.i % 7) + 1];
                const px = (x: number) => plot.x0 + (x / xMax) * (plot.x1 - plot.x0 - 10);
                const py = (y: number) =>
                  plot.y0 + (1 - (y - yLo) / (yHi - yLo || 1)) * (plot.y1 - plot.y0);
                const end = shown[shown.length - 1];
                return (
                  <g key={s.r.name}>
                    <polyline
                      fill="none"
                      stroke={col}
                      strokeWidth={isLast ? 3 : 2}
                      points={shown
                        .map((p) => `${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`)
                        .join(" ")}
                    />
                    <circle cx={px(end.x)} cy={py(end.y)} r={4} fill={col} />
                    <text
                      x={Math.min(px(end.x) + 6, plot.x1 - 70)}
                      y={py(end.y) - 8}
                      fill={col}
                      fontSize={12}
                    >
                      {s.r.label}
                    </text>
                  </g>
                );
              })}
              {liveText ? (
                <text x={plot.x0 + 10} y={plot.y0 + 4} fill={C.accent} fontSize={13}>
                  {liveText}
                </text>
              ) : null}
            </g>
          ) : null}

          {scene === 3 ? (
            <g>
              <Axis {...plot} xl="minutes of training" yl="dev loss after (lower is better)" />
              {pts.map((p, i) => {
                const x = plot.x0 + 20 + (p.minutes / maxMin) * (plot.x1 - plot.x0 - 120);
                const y = devY(p.dev);
                const k = ease(span(t, i * 0.25, i * 0.25 + 0.3));
                const isLast = i === pts.length - 1;
                return (
                  <g key={p.name} opacity={k}>
                    <circle
                      cx={x}
                      cy={lerp(plot.y0, y, k)}
                      r={7}
                      fill={isLast ? C.accent : SERIES[(i % 7) + 1]}
                    />
                    <text x={x + 12} y={y + 4} fill={isLast ? C.accent : C.ink} fontSize={12}>
                      {`${fmtN(p.n)}: ${num(p.minutes, 1)} min, ${num(p.dev, 2)}`}
                    </text>
                  </g>
                );
              })}
              <text x={plot.x1} y={plot.y0 + 6} fill={C.muted} fontSize={12} textAnchor="end">
                right = costs more time, down = learned more
              </text>
            </g>
          ) : null}
        </svg>
      )}
    </AnimStage>
  );
}

const EXPECTED = 1;

function guessReveal(results: LabVariantResult[], options: string[]) {
  if (!allEnded(results) || options.length === 0) return null;
  const pts = pointsOf(results);
  const pick = (i: number) => options[Math.min(i, options.length - 1)];
  if (pts.length < 3) {
    return {
      right: pick(EXPECTED),
      why: "Each extra example helps a bit less than the one before, so the gain from 800 to 1,600 is smaller than from 200 to 800 while the time keeps growing in a straight line.",
    };
  }
  const [a, b, c] = pts;
  const g1 = a.dev - b.dev;
  const g2 = b.dev - c.dev;
  let idx = EXPECTED;
  if (g2 <= 0.02) idx = 2;
  else if (g1 > 0 && g2 >= g1 * 1.33) idx = 0;
  const numbers = `Dev loss after ${fmtN(a.n)} examples was ${num(a.dev, 2)}, after ${fmtN(b.n)} it was ${num(b.dev, 2)} and after ${fmtN(c.n)} it was ${num(c.dev, 2)}. That is ${num(g1, 2)} gained going from ${fmtN(a.n)} to ${fmtN(b.n)} and ${num(g2, 2)} going from ${fmtN(b.n)} to ${fmtN(c.n)}, for ${num(b.minutes, 1)} and ${num(c.minutes, 1)} minutes of training.`;
  const why =
    idx === 1
      ? `${numbers} The first examples teach the format of the answers; later ones repeat what the model already knows, so each adds less while the time grows in a straight line.`
      : idx === 2
        ? `${numbers} Past ${fmtN(b.n)} examples the dev loss no longer fell, so the extra time bought nothing here.`
        : `${numbers} Here the second step gained as much as the first, so the curve had not flattened yet at this size.`;
  return { right: pick(idx), why };
}

const stepModule: StepModule = { Animation, guessReveal };
export default stepModule;
