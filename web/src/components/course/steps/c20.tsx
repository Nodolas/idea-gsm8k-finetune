/** Step c20's "See it" animation: LoRA against QLoRA, memory traded for time (AC12.5.14, AC12.5.15). */
import { AnimStage, C, SERIES, ease, lerp, num, pct, span } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { CourseRun } from "@/lib/api";

const BOOKS = 12;
// A fixed, made-up block of 16 weights (no randomness at render time).
const WEIGHTS = [
  0.82, -0.41, 0.15, 0.97, -0.66, 0.33, -0.08, 0.58, -0.93, 0.27, 0.71, -0.22, 0.46, -0.55, 0.04,
  -0.78,
];
const LEVELS = 16;

function level(w: number, scale: number) {
  const idx = Math.round(((w / scale + 1) / 2) * (LEVELS - 1));
  return (idx / (LEVELS - 1)) * 2 - 1;
}

function runState(run: CourseRun | undefined): string {
  if (!run) return "not run yet";
  if (run.state === "finished") return "finished";
  if (run.state === "running") return "running";
  if (run.state === "queued") return "queued";
  return run.state === "not-run" ? "not run yet" : run.state;
}

function Animation({ step, live, status }: StepAnimProps) {
  const lora = step.runs.find((r) => r.run === "lora");
  const qlora = step.runs.find((r) => r.run === "qlora");
  const have = (r?: CourseRun) => r?.accuracy !== null && r?.accuracy !== undefined;
  const real = have(lora) || have(qlora);
  const evalNow = status?.evaluation ?? null;
  const progress = evalNow && evalNow.total > 0 ? evalNow.scored / evalNow.total : 0;

  const rows = [
    { name: "LoRA", run: lora, color: C.muted, ex: { acc: 0.54, lo: 0.44, hi: 0.64, min: 12.5 } },
    {
      name: "QLoRA",
      run: qlora,
      color: C.accent,
      ex: { acc: 0.52, lo: 0.42, hi: 0.62, min: 18.7 },
    },
  ].map((r) => {
    const ok = have(r.run);
    return {
      ...r,
      acc: ok ? (r.run?.accuracy ?? 0) : real ? null : r.ex.acc,
      lo: ok ? (r.run?.interval_low ?? null) : real ? null : r.ex.lo,
      hi: ok ? (r.run?.interval_high ?? null) : real ? null : r.ex.hi,
      min: r.run?.minutes ?? (real ? null : r.ex.min),
    };
  });

  const factText = rows
    .map(
      (r) =>
        `${r.name}: ${r.acc === null ? `no score yet (${runState(r.run)})` : `${pct(r.acc)} on 100 dev problems (interval ${pct(r.lo)} to ${pct(r.hi)})`}, ${r.min === null ? "no time yet" : `${num(r.min, 1)} min`}.`,
    )
    .join(" ");

  return (
    <AnimStage
      stepId="c20"
      title="LoRA against QLoRA: the same training, a smaller base"
      live={live}
      liveScene={2}
      example={!real}
      scenes={[
        {
          title: "The big picture",
          caption:
            "The frozen model is a shelf of books. QLoRA vacuum-packs the books into a quarter of the space, but every book must be unpacked when it is read.",
        },
        {
          title: "Under the hood",
          caption:
            "A block of 64 weights is snapped to one of 16 levels (NF4) with one scale per block; for the maths it is decoded back to bf16.",
        },
        {
          title: "Your numbers",
          caption: live
            ? "The runs are going: the card shows each run's state and how many dev problems are scored."
            : "The two runs side by side: accuracy with its interval, and the minutes each took.",
        },
      ]}
      facts={
        <p>
          {factText} Peak memory is not drawn from your runs: read it on the Training page. The
          memory bars in the first scene are an illustration (about 1.2 GB against 0.4 GB for a 0.6B
          model).
          {live && evalNow ? ` Scoring now: ${evalNow.scored} of ${evalNow.total} problems.` : ""}
        </p>
      }
    >
      {({ scene, t }) => (
        <svg
          viewBox="0 0 720 360"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          fontSize="13"
        >
          {scene === 0 ? <Shelf t={t} /> : null}
          {scene === 1 ? <Block t={t} /> : null}
          {scene === 2 ? (
            <Numbers rows={rows} live={live} progress={progress} evalNow={evalNow} t={t} />
          ) : null}
        </svg>
      )}
    </AnimStage>
  );
}

function Shelf({ t }: { t: number }) {
  const pack = ease(span(t, 0.15, 0.5));
  const bookW = 44;
  const read = span(t, 0.6, 1);
  const reading = read > 0 && read < 1;
  return (
    <g>
      <text x="20" y="24" fill={C.ink} fontSize="14">
        LoRA: the frozen base stays in bf16 (16 bits per weight)
      </text>
      {Array.from({ length: BOOKS }, (_, i) => (
        <rect
          key={`a${i}`}
          x={20 + i * (bookW + 4)}
          y={40}
          width={bookW}
          height={70}
          rx={3}
          fill={C.panel}
          stroke={C.muted}
        />
      ))}
      <text x="20" y="130" fill={C.muted}>
        12 books take the whole shelf (about 1.2 GB for a 0.6B model, illustration)
      </text>
      <text x="20" y="176" fill={C.accent} fontSize="14">
        QLoRA: the same books, packed to 4 bits (a quarter of the space)
      </text>
      {Array.from({ length: BOOKS }, (_, i) => {
        const w = lerp(bookW, bookW / 4, pack);
        const gap = lerp(4, 1, pack);
        const idx = i === 4 ? 1 : 0;
        const lift = reading && i === 4 ? -14 : 0;
        return (
          <rect
            key={`b${i}`}
            x={20 + i * (w + gap)}
            y={192 + lift}
            width={idx && reading ? bookW : w}
            height={70}
            rx={3}
            fill={C.accent}
            fillOpacity={0.35}
            stroke={C.accent}
          />
        );
      })}
      <text x="20" y="284" fill={C.accent}>
        {pack < 1 ? "Packing..." : "The shelf is a quarter full (about 0.4 GB): the memory saving."}
      </text>
      {reading ? (
        <g>
          <circle
            cx={20 + 4 * 11 + 90}
            cy={232}
            r={10}
            fill="none"
            stroke={C.accent}
            strokeWidth={3}
            strokeDasharray="20 44"
            transform={`rotate(${read * 720} ${20 + 4 * 11 + 90} 232)`}
          />
          <text x={20 + 4 * 11 + 110} y={236} fill={C.ink}>
            unpacking: every read costs time
          </text>
        </g>
      ) : null}
      <text x="20" y="330" fill={C.ink}>
        Less memory, slower steps (about 1.5 times as long).
      </text>
    </g>
  );
}

function Block({ t }: { t: number }) {
  const snap = ease(span(t, 0.1, 0.45));
  const back = ease(span(t, 0.65, 0.95));
  const scale = 1;
  const W = 640;
  const x0 = 40;
  const colW = W / WEIGHTS.length;
  const yMid = 170;
  const amp = 100;
  return (
    <g>
      <text x="20" y="24" fill={C.ink} fontSize="14">
        One block of weights (16 shown of 64) snapped to 16 NF4 levels
      </text>
      {Array.from({ length: LEVELS }, (_, i) => {
        const v = (i / (LEVELS - 1)) * 2 - 1;
        return (
          <line
            key={i}
            x1={x0}
            x2={x0 + W}
            y1={yMid - v * amp}
            y2={yMid - v * amp}
            stroke={C.grid}
            strokeWidth={0.5}
          />
        );
      })}
      {WEIGHTS.map((w, i) => {
        const snapped = level(w, scale);
        const shown = lerp(w, snapped, snap);
        const cx = x0 + colW * (i + 0.5);
        return (
          <g key={i}>
            <rect
              x={cx - 10}
              y={Math.min(yMid, yMid - shown * amp)}
              width={20}
              height={Math.abs(shown * amp)}
              fill={snap > 0.5 ? C.accent : C.muted}
              fillOpacity={0.7}
            />
          </g>
        );
      })}
      <line x1={x0} x2={x0 + W} y1={yMid} y2={yMid} stroke={C.muted} />
      <rect
        x={x0}
        y={292}
        width={150}
        height={26}
        rx={4}
        fill={C.accent}
        fillOpacity={0.25}
        stroke={C.accent}
      />
      <text x={x0 + 10} y={310} fill={C.accent}>
        one scale per block
      </text>
      <text x={x0 + 170} y={310} fill={C.ink}>
        {back < 0.05
          ? "Stored: a 4-bit index per weight plus the block's scale."
          : "Read: index x scale gives bf16 again for the matrix multiply."}
      </text>
      <path
        d={`M ${x0 + 560} 285 l 0 -14 l -8 8 m 8 -8 l 8 8`}
        stroke={C.accent}
        strokeWidth={2}
        fill="none"
        opacity={back}
      />
      <text x={x0 + 440} y={50} fill={C.muted}>
        {back > 0.5 ? "decoded to bf16" : snap > 0.5 ? "snapped to levels" : "original weights"}
      </text>
    </g>
  );
}

interface Row {
  name: string;
  run?: CourseRun;
  color: string;
  acc: number | null;
  lo: number | null;
  hi: number | null;
  min: number | null;
}

function Numbers({
  rows,
  live,
  progress,
  evalNow,
  t,
}: {
  rows: Row[];
  live: boolean;
  progress: number;
  evalNow: { scored: number; total: number } | null;
  t: number;
}) {
  const grow = ease(span(t, 0, 0.6));
  const maxMin = Math.max(1, ...rows.map((r) => r.min ?? 0));
  return (
    <g>
      <text x="20" y="24" fill={C.ink} fontSize="14">
        Accuracy on 100 dev problems (bar, with its interval)
      </text>
      {rows.map((r, i) => {
        const y = 50 + i * 70;
        const accW = (r.acc ?? 0) * 400 * grow;
        return (
          <g key={r.name}>
            <text x="20" y={y + 18} fill={i === 1 ? C.accent : C.ink}>
              {r.name}
            </text>
            <rect x={90} y={y} width={400} height={26} fill={C.panel} stroke={C.hair} />
            <rect
              x={90}
              y={y}
              width={accW}
              height={26}
              fill={i === 1 ? C.accent : SERIES[7]}
              fillOpacity={0.7}
            />
            {r.lo !== null && r.hi !== null ? (
              <line
                x1={90 + r.lo * 400}
                x2={90 + r.hi * 400}
                y1={y + 13}
                y2={y + 13}
                stroke={C.ink}
                strokeWidth={2}
                opacity={grow}
              />
            ) : null}
            <text x={500} y={y + 18} fill={C.ink}>
              {r.acc === null ? runState(r.run) : `${pct(r.acc)} (${pct(r.lo)} to ${pct(r.hi)})`}
            </text>
            <rect
              x={90}
              y={y + 32}
              width={((r.min ?? 0) / maxMin) * 400 * grow}
              height={8}
              fill={i === 1 ? C.accent : C.muted}
            />
            <text x={500} y={y + 40} fill={C.muted}>
              {r.min === null ? "no time yet" : `${num(r.min, 1)} min`}
            </text>
          </g>
        );
      })}
      <text x="20" y="220" fill={C.muted}>
        The intervals overlap: the gap in accuracy is noise. The minutes differ: QLoRA pays in time.
      </text>
      <text x="20" y="244" fill={C.muted}>
        Peak memory is not part of these rows: see the Training page.
      </text>
      {live ? (
        <g>
          <text x="20" y="284" fill={C.accent}>
            {evalNow
              ? `Scoring: ${evalNow.scored} of ${evalNow.total} problems`
              : "Waiting for the run to start scoring"}
          </text>
          <rect x="20" y="294" width="400" height="10" fill={C.panel} stroke={C.hair} />
          <rect x="20" y="294" width={400 * progress} height="10" fill={C.accent} />
        </g>
      ) : null}
    </g>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
