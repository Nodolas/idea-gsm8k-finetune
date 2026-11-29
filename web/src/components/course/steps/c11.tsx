/** Step c11's "See it" animation: LoRA rank, from the frozen matrix to the numbers of the run. */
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

interface Row {
  name: string;
  label: string;
  rank: number;
  params: number | null;
  dev: number | null;
  devBefore: number | null;
  points: Array<{ x: number; y: number }>;
}

const EXAMPLE: Row[] = [
  {
    name: "rank-1",
    label: "Rank 1",
    rank: 1,
    params: 24576,
    dev: 2.31,
    devBefore: 3.1,
    points: [],
  },
  {
    name: "rank-8",
    label: "Rank 8",
    rank: 8,
    params: 196608,
    dev: 2.24,
    devBefore: 3.1,
    points: [],
  },
  {
    name: "rank-64",
    label: "Rank 64",
    rank: 64,
    params: 1572864,
    dev: 2.23,
    devBefore: 3.1,
    points: [],
  },
];

function rankOf(r: LabVariantResult): number {
  const cfg = r.summary?.config?.lora_rank;
  if (typeof cfg === "number" && cfg > 0) return cfg;
  const m = /(\d+)/.exec(r.name);
  return m ? Number(m[1]) : 1;
}

function toRows(lab: LabLesson | null): Row[] {
  if (!lab) return [];
  return lab.results.map((r) => {
    const { train, dev } = lossSeries(r);
    const pts = [...train, ...dev].sort((a, b) => a.x - b.x);
    return {
      name: r.name,
      label: r.label,
      rank: rankOf(r),
      params: r.summary?.trainable_params ?? null,
      dev: r.summary?.dev_loss_after ?? null,
      devBefore: r.summary?.dev_loss_before ?? null,
      points: pts,
    };
  });
}

export const grp = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

function Animation({ lab, live }: StepAnimProps) {
  const real = toRows(lab);
  const withSummary = real.filter((r) => r.params !== null && r.dev !== null);
  const haveNumbers = withSummary.length >= 2;
  const rows: Row[] = haveNumbers ? withSummary : EXAMPLE;
  const lv = labLive(lab);
  const linesExist = real.some((r) => r.points.length >= 2);
  const example = !haveNumbers && !(live && linesExist);
  const curveRows: Row[] = live || linesExist ? real.filter((r) => r.points.length >= 1) : [];
  const sorted = [...rows].sort((a, b) => a.rank - b.rank);
  const perRank = sorted[0].params !== null ? sorted[0].params / sorted[0].rank : 24576;
  const total = lab?.results.find((r) => r.summary)?.summary?.total_params ?? 30691328;
  const top = sorted[sorted.length - 1];
  const second = sorted.length > 1 ? sorted[sorted.length - 2] : sorted[0];

  const facts = (
    <ul className="list-disc pl-5">
      <li>
        {`Trainable weights: ${sorted.map((r) => `rank ${r.rank} trains ${grp(r.params ?? r.rank * perRank)}`).join(", ")}.`}
      </li>
      <li>{`The frozen model keeps about ${grp(total)} weights; none of them change.`}</li>
      <li>
        {`Dev loss after training: ${sorted.map((r) => `rank ${r.rank} ${num(r.dev, 3)}`).join(", ")}.`}
      </li>
    </ul>
  );

  return (
    <AnimStage
      stepId="c11"
      title="LoRA rank: how thin the learned update is"
      live={live}
      liveScene={2}
      example={example}
      facts={facts}
      scenes={[
        {
          title: "The big picture",
          caption:
            "The big grey matrix is frozen (locked). LoRA learns two thin orange strips, B and A, and adds their product to it.",
        },
        {
          title: "Rank = strip thickness",
          caption:
            "The rank is how thick the strips are. A thicker strip means more trainable weights, while the frozen weights stay the same.",
        },
        {
          title: "Learning curves",
          caption:
            "The loss of each rank while it trains. The curves end close together: more rank buys little.",
          ms: 7000,
        },
        {
          title: "Your numbers",
          caption:
            "Trainable weights (orange bars, log scale) grow with the rank; the dev loss (dots) flattens after a small rank.",
          ms: 7000,
        },
      ]}
    >
      {({ scene, t }) => (
        <svg viewBox="0 0 700 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {scene === 0 ? <Big t={t} /> : null}
          {scene === 1 ? <Strips t={t} sorted={sorted} perRank={perRank} total={total} /> : null}
          {scene === 2 ? (
            <Curves
              t={live ? 1 : t}
              rows={curveRows.length > 0 ? curveRows : sorted}
              synthetic={curveRows.length === 0}
              live={live}
              lv={lv}
              runningLabel={real.find((r) => r.name === lv.variant)?.label ?? null}
            />
          ) : null}
          {scene === 3 ? <Numbers t={t} sorted={sorted} top={top} second={second} /> : null}
        </svg>
      )}
    </AnimStage>
  );
}

function Lock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-14" y="-4" width="28" height="22" rx="3" fill={C.muted} />
      <path d="M-8 -4 v-8 a8 8 0 0 1 16 0 v8" fill="none" stroke={C.muted} strokeWidth="3" />
    </g>
  );
}

function Big({ t }: { t: number }) {
  const bIn = ease(span(t, 0.1, 0.45));
  const aIn = ease(span(t, 0.3, 0.65));
  const sumIn = ease(span(t, 0.6, 0.95));
  return (
    <g>
      <rect x="40" y="60" width="200" height="200" fill={C.hair} stroke={C.muted} />
      <text x="140" y="165" textAnchor="middle" fill={C.ink} fontSize="14">
        W (frozen)
      </text>
      <Lock x={140} y={205} />
      <text x="140" y="290" textAnchor="middle" fill={C.muted} fontSize="12">
        the model's own weights
      </text>
      <text x="262" y="165" textAnchor="middle" fill={C.ink} fontSize="26">
        +
      </text>
      <g opacity={bIn} transform={`translate(${lerp(-30, 0, bIn)} 0)`}>
        <rect x="290" y="60" width="18" height="200" fill={C.accent} />
        <text x="299" y="285" textAnchor="middle" fill={C.accent} fontSize="13">
          B
        </text>
      </g>
      <text x="326" y="165" textAnchor="middle" fill={C.ink} fontSize="22" opacity={aIn}>
        ×
      </text>
      <g opacity={aIn} transform={`translate(0 ${lerp(30, 0, aIn)})`}>
        <rect x="345" y="151" width="200" height="18" fill={C.accent} />
        <text x="445" y="195" textAnchor="middle" fill={C.accent} fontSize="13">
          A
        </text>
      </g>
      <g opacity={sumIn}>
        <text x="445" y="100" textAnchor="middle" fill={C.accent} fontSize="14">
          B × A: the small learned update
        </text>
        <text x="445" y="320" textAnchor="middle" fill={C.ink} fontSize="13">
          Only the orange strips are trained.
        </text>
      </g>
    </g>
  );
}

function Strips({
  t,
  sorted,
  perRank,
  total,
}: {
  t: number;
  sorted: Row[];
  perRank: number;
  total: number;
}) {
  const ranks = Array.from(new Set([1, 4, 16, 64, ...sorted.map((r) => r.rank)])).sort(
    (a, b) => a - b,
  );
  const pos = ease(t) * (ranks.length - 1);
  const i = Math.min(ranks.length - 2, Math.floor(pos));
  const f = pos - i;
  const r = lerp(ranks[i], ranks[i + 1], f);
  const shown = Math.round(r);
  const thick = 6 + (Math.log2(Math.max(1, r)) / 6) * 40;
  const trainable = Math.round(r * perRank);
  return (
    <g>
      <rect x="40" y="50" width="200" height="200" fill={C.hair} stroke={C.muted} />
      <text x="140" y="155" textAnchor="middle" fill={C.ink} fontSize="14">
        W (frozen)
      </text>
      <Lock x={140} y={195} />
      <rect x="290" y={150 - 100} width={thick} height="200" fill={C.accent} />
      <rect x="345" y={150 - thick / 2} width="200" height={thick} fill={C.accent} />
      <text x="420" y="285" textAnchor="middle" fill={C.accent} fontSize="16">
        {`rank r = ${shown}`}
      </text>
      <text x="40" y="305" fill={C.muted} fontSize="13">
        {`Frozen weights: ${grp(total)} (never change)`}
      </text>
      <text x="40" y="330" fill={C.accent} fontSize="14">
        {`Trainable now: ${grp(trainable)} (d×r + r×k per layer, summed)`}
      </text>
    </g>
  );
}

function Curves({
  t,
  rows,
  synthetic,
  live,
  lv,
  runningLabel,
}: {
  t: number;
  rows: Row[];
  synthetic: boolean;
  live: boolean;
  lv: ReturnType<typeof labLive>;
  runningLabel: string | null;
}) {
  const series = rows.map((r) => {
    if (!synthetic && r.points.length > 0) return r.points;
    const a = r.devBefore ?? 3.1;
    const b = r.dev ?? 2.3;
    return [0, 0.25, 0.5, 0.75, 1].map((x) => ({ x, y: b + (a - b) * (1 - x) ** 2 }));
  });
  const all = series.flat();
  const xMax = Math.max(1, ...all.map((p) => p.x));
  const yMin = Math.min(...all.map((p) => p.y)) - 0.05;
  const yMax = Math.max(...all.map((p) => p.y)) + 0.05;
  const box = { w: 600, h: 230, xMax, yMin, yMax, pad: 10 };
  return (
    <g>
      <g transform="translate(70 30)">
        <rect width="600" height="230" fill="none" stroke={C.hair} />
        {series.map((pts, k) => {
          const upTo = pts.filter((p) => p.x <= t * xMax + 1e-9);
          const shown = upTo.length >= 2 ? upTo : pts.slice(0, 2);
          const accent = rows[k].rank === Math.max(...rows.map((r) => r.rank)) && !live;
          return (
            <polyline
              key={rows[k].name}
              points={linePoints(shown, box)}
              fill="none"
              stroke={accent ? C.accent : SERIES[(k + 1) % SERIES.length]}
              strokeWidth={accent ? 3 : 2}
            />
          );
        })}
      </g>
      <text x="70" y="22" fill={C.muted} fontSize="12">
        {`loss (lower is better): ${num(yMax, 2)} top, ${num(yMin, 2)} bottom`}
      </text>
      <text x="370" y="285" textAnchor="middle" fill={C.muted} fontSize="12">
        training steps
      </text>
      {rows.map((r, k) => (
        <g key={r.name} transform={`translate(${70 + k * 150} 320)`}>
          <rect width="14" height="4" y="-2" fill={SERIES[(k + 1) % SERIES.length]} />
          <text x="20" y="4" fill={C.ink} fontSize="12">
            {r.label}
          </text>
        </g>
      ))}
      {live && lv.running ? (
        <text x="70" y="347" fill={C.accent} fontSize="13">
          {`Now training ${runningLabel ?? "a variant"}: step ${lv.step} of ${lv.total}${
            lv.loss !== null ? `, loss ${num(lv.loss, 2)}` : ""
          }`}
        </text>
      ) : null}
    </g>
  );
}

function Numbers({ t, sorted, top, second }: { t: number; sorted: Row[]; top: Row; second: Row }) {
  const ps = sorted.map((r) => Math.max(1, r.params ?? 1));
  const lo = Math.log10(Math.min(...ps)) - 0.3;
  const hi = Math.log10(Math.max(...ps));
  const devs = sorted.map((r) => r.dev ?? 0);
  const dMin = Math.min(...devs) - 0.1;
  const dMax = Math.max(...devs) + 0.1;
  const slot = 600 / sorted.length;
  const grow = ease(span(t, 0, 0.6));
  const dots = ease(span(t, 0.4, 1));
  const dotPts = sorted.map((r, k) => ({
    x: 60 + slot * k + slot / 2,
    y: 40 + (1 - ((r.dev ?? 0) - dMin) / (dMax - dMin)) * 170,
  }));
  return (
    <g>
      <text x="60" y="22" fill={C.muted} fontSize="12">
        orange bars: trainable weights (log scale), dots: dev loss after training
      </text>
      {sorted.map((r, k) => {
        const h = ((Math.log10(Math.max(1, r.params ?? 1)) - lo) / (hi - lo)) * 170 * grow;
        const cx = 60 + slot * k + slot / 2;
        return (
          <g key={r.name}>
            <rect x={cx - 30} y={230 - h} width="60" height={h} fill={C.accent} opacity="0.85" />
            <text x={cx} y="250" textAnchor="middle" fill={C.ink} fontSize="12">
              {`rank ${r.rank}`}
            </text>
            <text x={cx} y="267" textAnchor="middle" fill={C.muted} fontSize="11">
              {grp(r.params ?? 0)}
            </text>
          </g>
        );
      })}
      <polyline
        points={dotPts.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="none"
        stroke={C.ink}
        strokeWidth="2"
        opacity={dots}
      />
      {dotPts.map((p, k) => (
        <g key={sorted[k].name} opacity={dots}>
          <circle cx={p.x} cy={p.y} r="6" fill={C.ink} />
          <text x={p.x + 10} y={p.y - 8} fill={C.ink} fontSize="12">
            {num(sorted[k].dev, 3)}
          </text>
        </g>
      ))}
      <text x="60" y="300" fill={C.ink} fontSize="13" opacity={dots}>
        {`Rank ${second.rank} to rank ${top.rank}: dev loss ${num(second.dev, 3)} to ${num(top.dev, 3)}.`}
      </text>
      <text x="60" y="322" fill={C.muted} fontSize="12" opacity={dots}>
        Differences under about 0.02 are noise.
      </text>
    </g>
  );
}

function guessReveal(results: LabVariantResult[], options: string[]) {
  if (!allEnded(results) || options.length < 3) return null;
  const rows = results
    .map((r) => ({
      rank: rankOf(r),
      dev: r.summary?.dev_loss_after ?? null,
      p: r.summary?.trainable_params ?? 0,
    }))
    .sort((a, b) => a.rank - b.rank);
  const withDev = rows.filter((r) => r.dev !== null);
  if (withDev.length < 2) return null;
  const small = withDev.length >= 3 ? withDev[1] : withDev[0];
  const big = withDev[withDev.length - 1];
  const gain = (small.dev as number) - (big.dev as number);
  const idx = gain > 0.15 ? 0 : gain < -0.02 ? 2 : 1;
  const mult = small.p > 0 ? Math.round(big.p / small.p) : big.rank / small.rank;
  const head = `Rank ${small.rank} ended at dev loss ${num(small.dev, 3)} and rank ${big.rank}, with about ${mult} times more trainable weights, at ${num(big.dev, 3)}. `;
  const tail = [
    "The bigger adapter did gain a lot here, so this task needed more capacity than usual. ",
    "That is a change of " +
      num(Math.abs(gain), 3) +
      ", within about 0.02 to 0.1: learning an answer style is a simple change, so a small rank already captures most of it and extra rank buys little. ",
    "The bigger adapter ended worse, most likely noise or a slightly overfit adapter; more rank did not help. ",
  ][idx];
  return {
    right: options[idx],
    why: head + tail + "Keep the smaller rank when dev loss is the same.",
  };
}

const stepModule: StepModule = { Animation, guessReveal };
export default stepModule;
