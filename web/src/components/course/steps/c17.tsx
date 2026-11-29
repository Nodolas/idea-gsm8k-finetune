/**
 * Step c17's "See it" animation: seed noise (lab lesson l11, AC12.5.14-AC12.5.16).
 * Scene 1 three boats, scene 2 the three dev-loss curves with the noise band, scene 3 the spread as a
 * ruler, scene 4 the numbers.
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
import type { LabVariantResult } from "@/lib/api";

type Pt = { x: number; y: number };
interface Curve {
  name: string;
  label: string;
  pts: Pt[];
  final: number;
}

const EXAMPLE_CURVES: Curve[] = [
  [1, 2.9, 1.52],
  [2, 2.86, 1.47],
  [3, 2.94, 1.58],
].map(([n, start, end]) => {
  const pts = Array.from({ length: 11 }, (_, i) => {
    const f = i / 10;
    return { x: i * 10, y: end + (start - end) * Math.exp(-3.2 * f) + 0.03 * Math.sin(i * n) };
  });
  pts[10] = { x: 100, y: end };
  return { name: `seed-${n}`, label: `Seed ${n}`, pts, final: end };
});

function curvesFrom(lab: StepAnimProps["lab"]): { curves: Curve[]; example: boolean } {
  const real: Curve[] = [];
  for (const r of lab?.results ?? []) {
    const dev = lossSeries(r).dev;
    if (dev.length < 1) continue;
    real.push({
      name: r.name,
      label: r.label,
      pts: dev,
      final: r.summary?.dev_loss_after ?? dev[dev.length - 1].y,
    });
  }
  if (real.length === 0) return { curves: EXAMPLE_CURVES, example: true };
  return { curves: real, example: false };
}

function yAt(pts: Pt[], x: number): number | null {
  if (pts.length === 0 || x < pts[0].x || x > pts[pts.length - 1].x) return null;
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i].x) {
      const a = pts[i - 1];
      const b = pts[i];
      return b.x === a.x ? b.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
    }
  }
  return pts[pts.length - 1].y;
}

function spreadOf(values: number[]): number {
  return values.length > 0 ? Math.max(...values) - Math.min(...values) : 0;
}

function Animation({ lab, live }: StepAnimProps) {
  const { curves, example } = curvesFrom(lab);
  const finals = curves.map((c) => c.final);
  const spread = spreadOf(finals);
  const lv = labLive(lab);
  const xMax = Math.max(1, ...curves.flatMap((c) => c.pts.map((p) => p.x)));
  const ys = curves.flatMap((c) => c.pts.map((p) => p.y));
  const yLo = Math.min(...ys) - 0.1;
  const yHi = Math.max(...ys) + 0.1;
  const W = 600;
  const H = 300;
  const px = (x: number) => 50 + (x / xMax) * (W - 70);
  const py = (y: number) => 20 + (1 - (y - yLo) / (yHi - yLo || 1)) * (H - 60);

  const grid = Array.from({ length: 41 }, (_, i) => (i / 40) * xMax);
  const band = grid
    .map((x) => {
      const vs = curves.map((c) => yAt(c.pts, x)).filter((v): v is number => v !== null);
      return vs.length >= 1 ? { x, lo: Math.min(...vs), hi: Math.max(...vs) } : null;
    })
    .filter((b): b is { x: number; lo: number; hi: number } => b !== null);

  const meanFinal = finals.reduce((a, b) => a + b, 0) / (finals.length || 1);
  const liveText =
    live && lv.running
      ? `Live: ${lv.variant ?? "a seed"} is training, step ${lv.step} of ${lv.total}.`
      : null;

  return (
    <AnimStage
      stepId="c17"
      title="Same run, different seed: how far apart do they land?"
      live={live}
      liveScene={1}
      example={example}
      height={380}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Three identical paper boats are released on the same river at slightly different spots. They end in three different places: that scatter is the noise.",
        },
        {
          title: "Three seeds",
          caption: `The dev-loss curves of seeds 1, 2 and 3 on top of each other. The orange band between the highest and the lowest is the noise.`,
          ms: 8000,
        },
        {
          title: "The spread as a ruler",
          caption:
            "The spread (largest minus smallest final dev loss) becomes a ruler. A difference shorter than the ruler is noise; a clearly longer one may be a finding.",
        },
        {
          title: "Your numbers",
          caption: "The final dev loss of each seed and the spread between them.",
        },
      ]}
      facts={
        <p>
          {liveText ? `${liveText} ` : ""}
          {curves.map((c) => `${c.label}: dev loss ${num(c.final, 3)}. `).join("")}
          {`Spread (largest minus smallest): ${num(spread, 3)}.`}
        </p>
      }
    >
      {({ scene, t }) => {
        if (scene === 0) {
          const k = ease(span(t, 0.1, 0.9));
          const ends = [-46, 8, 52];
          return (
            <svg
              viewBox="0 0 600 340"
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
            >
              <rect x="0" y="120" width="600" height="110" fill={C.grid} opacity="0.5" />
              <path
                d="M0 150 Q 150 120 300 150 T 600 150 M0 200 Q 150 170 300 200 T 600 200"
                stroke={C.hair}
                fill="none"
              />
              <text x="16" y="108" fill={C.muted} fontSize="12">
                Start: same river, same boat
              </text>
              {ends.map((dy, i) => {
                const x = lerp(40, 520, k);
                const y =
                  120 + 20 + i * 30 + dy * k * (i === 1 ? 0.3 : 0.5) + 6 * Math.sin(k * 9 + i);
                const accent = i === 1;
                return (
                  <g key={i} transform={`translate(${x} ${y})`}>
                    <path
                      d="M0 14 L40 14 L32 26 L8 26 Z"
                      fill={accent ? C.accent : SERIES[7]}
                      opacity="0.9"
                    />
                    <path d="M20 14 L20 -8 L34 12 Z" fill={C.panel} stroke={C.muted} />
                    <text x="2" y="42" fill={C.ink} fontSize="12">{`Seed ${i + 1}`}</text>
                  </g>
                );
              })}
              <text x="360" y="296" fill={C.accent} fontSize="13">
                Three places: that scatter is the noise
              </text>
            </svg>
          );
        }
        if (scene === 1) {
          const cut = live ? xMax : xMax * ease(span(t, 0.05, 0.95));
          const shown = band.filter((b) => b.x <= cut);
          const poly =
            shown.length > 1
              ? [
                  ...shown.map((b) => `${px(b.x)},${py(b.hi)}`),
                  ...[...shown].reverse().map((b) => `${px(b.x)},${py(b.lo)}`),
                ].join(" ")
              : "";
          return (
            <svg
              viewBox={`0 0 ${W} ${H}`}
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
            >
              <line x1="50" y1={H - 40} x2={W - 20} y2={H - 40} stroke={C.hair} />
              <line x1="50" y1="20" x2="50" y2={H - 40} stroke={C.hair} />
              <text x="52" y="16" fill={C.muted} fontSize="11">
                dev loss
              </text>
              <text x={W - 120} y={H - 22} fill={C.muted} fontSize="11">
                training step
              </text>
              {poly ? <polygon points={poly} fill={C.accent} opacity="0.35" /> : null}
              {curves.map((c, i) => {
                const pts = c.pts.filter((p) => p.x <= cut);
                if (pts.length < 2) return null;
                return (
                  <polyline
                    key={c.name}
                    points={pts.map((p) => `${px(p.x)},${py(p.y)}`).join(" ")}
                    fill="none"
                    stroke={SERIES[(i % 3) + 1]}
                    strokeWidth="2"
                  />
                );
              })}
              {curves.map((c, i) => (
                <text
                  key={c.name}
                  x={64 + i * 110}
                  y={H - 6}
                  fill={SERIES[(i % 3) + 1]}
                  fontSize="12"
                >
                  {c.label}
                </text>
              ))}
              <text x={W - 150} y="40" fill={C.accent} fontSize="13">
                orange band = the noise
              </text>
              {liveText ? (
                <text x="60" y="40" fill={C.accent} fontSize="12">
                  {liveText}
                </text>
              ) : null}
            </svg>
          );
        }
        const unit = 420 / Math.max(spread * 3.2, 1e-6);
        const k = ease(span(t, 0.05, 0.5));
        const rulerW = spread * unit * k;
        if (scene === 2) {
          const others = [
            { label: "A small difference, half the ruler", v: spread * 0.5, noise: true },
            { label: "A big difference, three times the ruler", v: spread * 3, noise: false },
          ];
          const k2 = ease(span(t, 0.5, 0.95));
          return (
            <svg
              viewBox="0 0 600 340"
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
            >
              <text x="40" y="50" fill={C.accent} fontSize="13">
                {`The ruler: spread ${num(spread, 3)}`}
              </text>
              <rect x="40" y="60" width={Math.max(rulerW, 2)} height="22" fill={C.accent} />
              {others.map((o, i) => (
                <g key={o.label}>
                  <text x="40" y={130 + i * 80} fill={C.ink} fontSize="12">
                    {`${o.label} (${num(o.v, 3)})`}
                  </text>
                  <rect
                    x="40"
                    y={140 + i * 80}
                    width={Math.max(o.v * unit * k2, 2)}
                    height="22"
                    fill={o.noise ? SERIES[7] : C.ok}
                  />
                  <line
                    x1={40 + spread * unit}
                    y1="56"
                    x2={40 + spread * unit}
                    y2={170 + i * 80}
                    stroke={C.accent}
                    strokeDasharray="4 4"
                  />
                  <text x="40" y={186 + i * 80} fill={o.noise ? C.muted : C.ok} fontSize="12">
                    {o.noise ? "Shorter than the ruler: noise" : "Clearly longer: may be a finding"}
                  </text>
                </g>
              ))}
              <text x="40" y="320" fill={C.muted} fontSize="11">
                The two example differences are drawn as multiples of your spread.
              </text>
            </svg>
          );
        }
        const shownN = Math.ceil(ease(span(t, 0, 0.6)) * curves.length);
        return (
          <svg viewBox="0 0 600 340" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            {curves.map((c, i) => (
              <g key={c.name} opacity={i < shownN ? 1 : 0.1}>
                <text x="40" y={50 + i * 44} fill={SERIES[(i % 3) + 1]} fontSize="15">
                  {`${c.label}: dev loss ${num(c.final, 3)}`}
                </text>
                <rect
                  x="40"
                  y={58 + i * 44}
                  width={Math.max(
                    ((c.final - (meanFinal - spread * 2)) / (spread * 4 || 1)) * 400,
                    4,
                  )}
                  height="8"
                  fill={SERIES[(i % 3) + 1]}
                  opacity="0.6"
                />
              </g>
            ))}
            <text x="40" y="240" fill={C.accent} fontSize="18">
              {`Spread: ${num(spread, 3)}`}
            </text>
            <text x="40" y="270" fill={C.muted} fontSize="12">
              Any difference smaller than this is not a finding.
            </text>
          </svg>
        );
      }}
    </AnimStage>
  );
}

function finalLosses(results: LabVariantResult[]): number[] {
  return results
    .map((r) => r.summary?.dev_loss_after)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
}

const stepModule: StepModule = {
  Animation,
  guessReveal: (results, options) => {
    if (!allEnded(results) || options.length < 3) return null;
    const vals = finalLosses(results);
    if (vals.length === 0) return null;
    const spread = spreadOf(vals);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const idx = spread === 0 ? 0 : spread / (mean || 1) > 0.25 ? 2 : 1;
    const list = results.map((r) => `${r.label} ${num(r.summary?.dev_loss_after, 3)}`).join(", ");
    const verdict =
      idx === 1
        ? "Small but not zero: the seed shuffles the examples and starts the adapter differently, so every run lands a little elsewhere. That spread is the noise a difference between settings has to beat."
        : idx === 0
          ? "The runs came out the same here."
          : "The runs are far apart, so a single run tells you little.";
    return {
      right: options[idx],
      why: `The final dev losses were ${list}. The spread, largest minus smallest, is ${num(spread, 3)}. ${verdict}`,
    };
  },
};
export default stepModule;
