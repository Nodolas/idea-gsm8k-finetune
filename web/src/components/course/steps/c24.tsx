/** c24 "What moved the score, and noise": its animation (AC12.5.14, AC12.5.15). */
import { AnimStage, C, ease, lerp, pct, span } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { CourseComparisonRow } from "@/lib/api";

const EXAMPLE_ROWS: CourseComparisonRow[] = [
  {
    step: "c01",
    run: "base",
    attempt_id: "base-1",
    model: "Qwen3-0.6B-Base",
    method: "base",
    accuracy: 0.55,
    interval_low: 0.45,
    interval_high: 0.65,
    gain_pts: null,
    noise: null,
    minutes: 4,
  },
  {
    step: "c08",
    run: "sft-a",
    attempt_id: "sft-a-1",
    model: "Qwen3-0.6B-Base",
    method: "sft",
    accuracy: 0.52,
    interval_low: 0.42,
    interval_high: 0.62,
    gain_pts: -3,
    noise: "within noise",
    minutes: 6,
  },
  {
    step: "c22",
    run: "self",
    attempt_id: "self-1",
    model: "Qwen3-0.6B-Base",
    method: "selfcot",
    accuracy: 0.58,
    interval_low: 0.48,
    interval_high: 0.68,
    gain_pts: 3,
    noise: "within noise",
    minutes: 7,
  },
  {
    step: "c05",
    run: "big",
    attempt_id: "big-1",
    model: "Qwen3-1.7B-Base",
    method: "base",
    accuracy: 0.8,
    interval_low: 0.72,
    interval_high: 0.88,
    gain_pts: null,
    noise: null,
    minutes: 9,
  },
];

const isFinding = (r: CourseComparisonRow) => (r.noise ?? "").startsWith("outside");
const label = (r: CourseComparisonRow) => `${r.run} (${r.method})`;

function Forest({ rows, t }: { rows: CourseComparisonRow[]; t: number }) {
  const shown = rows.slice(0, 9);
  const lo = Math.max(0, Math.min(...shown.map((r) => r.interval_low)) - 0.03);
  const hi = Math.min(1, Math.max(...shown.map((r) => r.interval_high)) + 0.03);
  const W = 640;
  const H = 360;
  const left = 150;
  const right = W - 90;
  const x = (v: number) => left + ((v - lo) / (hi - lo || 1)) * (right - left);
  const base = shown.find((r) => r.method === "base") ?? shown[0];
  const rowH = Math.min(36, (H - 70) / shown.length);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <line
        x1={x(base.accuracy)}
        x2={x(base.accuracy)}
        y1={20}
        y2={H - 30}
        stroke={C.ink}
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      <text
        x={x(base.accuracy)}
        y={14}
        textAnchor="middle"
        fontSize={12}
        fill={C.ink}
      >{`baseline ${pct(base.accuracy)}`}</text>
      {shown.map((r, i) => {
        const y = 40 + i * rowH;
        const p = ease(span(t, i * 0.08, i * 0.08 + 0.4));
        const color = isFinding(r) ? C.accent : C.muted;
        return (
          <g key={r.attempt_id}>
            <text x={4} y={y + 4} fontSize={11} fill={C.ink}>
              {label(r)}
            </text>
            <line
              x1={x(r.interval_low)}
              x2={lerp(x(r.interval_low), x(r.interval_high), p)}
              y1={y}
              y2={y}
              stroke={color}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <circle cx={x(r.accuracy)} cy={y} r={5 * p} fill={color} />
            <text x={right + 8} y={y + 4} fontSize={11} fill={color}>
              {`${pct(r.accuracy)} ${r.gain_pts === null ? "baseline" : `${r.gain_pts > 0 ? "+" : ""}${r.gain_pts.toFixed(1)}`}`}
            </text>
          </g>
        );
      })}
      <text x={left} y={H - 8} fontSize={11} fill={C.muted}>
        {pct(lo)}
      </text>
      <text x={right} y={H - 8} fontSize={11} fill={C.muted} textAnchor="end">
        {pct(hi)}
      </text>
      <text x={(left + right) / 2} y={H - 8} fontSize={11} fill={C.accent} textAnchor="middle">
        orange: outside the baseline's noise
      </text>
    </svg>
  );
}

function Runners({ t }: { t: number }) {
  const runners = [
    { name: "baseline", at: 0.3, w: 0.12 },
    { name: "run A", at: 0.34, w: 0.12 },
    { name: "run B", at: 0.27, w: 0.12 },
    { name: "run C", at: 0.7, w: 0.12 },
  ];
  const p = ease(span(t, 0, 0.7));
  const X = (v: number) => 40 + v * 560;
  return (
    <svg viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <line x1={X(0.3)} x2={X(0.3)} y1={30} y2={300} stroke={C.ink} strokeDasharray="5 4" />
      <text x={X(0.3)} y={22} textAnchor="middle" fontSize={12} fill={C.ink}>
        baseline's finish line
      </text>
      {runners.map((r, i) => {
        const y = 60 + i * 62;
        const win = i === 3;
        const color = win ? C.accent : C.muted;
        const cx = lerp(X(0.05), X(r.at), p);
        return (
          <g key={r.name}>
            <rect
              x={cx - X(r.w) / 2 + 20}
              y={y - 18}
              width={X(r.w) - 20}
              height={36}
              rx={6}
              fill="none"
              stroke={color}
              strokeDasharray="4 3"
            />
            <circle cx={cx} cy={y} r={11} fill={color} />
            <text x={4} y={y + 4} fontSize={11} fill={C.ink}>
              {r.name}
            </text>
            <text x={cx + 30} y={y + 4} fontSize={11} fill={color}>
              {win ? "clearly ahead" : "inside the fuzz: can't tell"}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Paired({ t }: { t: number }) {
  const right = 26;
  const wrong = 17;
  const p = ease(span(t, 0.1, 0.7));
  return (
    <svg viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <text x={20} y={26} fontSize={12} fill={C.ink}>
        Two separate intervals on 496 problems: 79.0% (±3.6) and 80.8% (±3.5) overlap.
      </text>
      <text x={20} y={70} fontSize={12} fill={C.ink}>
        Paired: the same problems, run against base
      </text>
      <rect x={160} y={100} width={lerp(0, right * 12, p)} height={44} fill={C.accent} />
      <text x={20} y={127} fontSize={12} fill={C.ink}>
        newly right
      </text>
      <text x={168 + right * 12} y={127} fontSize={12} fill={C.accent}>{`${right}`}</text>
      <rect x={160} y={170} width={lerp(0, wrong * 12, p)} height={44} fill={C.muted} />
      <text x={20} y={197} fontSize={12} fill={C.ink}>
        newly wrong
      </text>
      <text x={168 + wrong * 12} y={197} fontSize={12} fill={C.muted}>{`${wrong}`}</text>
      <text
        x={20}
        y={260}
        fontSize={13}
        fill={C.ink}
      >{`26 vs 17: sign test p = 0.22, still within noise, but the count`}</text>
      <text x={20} y={282} fontSize={13} fill={C.ink}>
        ignores problems both got right or both got wrong.
      </text>
    </svg>
  );
}

function Ladder({ t }: { t: number }) {
  const steps = [
    { name: "1.7B model over 0.6B (dev)", gain: 19.3, hi: true },
    { name: "SFT, default dials", gain: -0.4, hi: false },
    { name: "self-taught", gain: -2.8, hi: false },
    { name: "GRPO", gain: 1.8, hi: false },
  ];
  const zero = 250;
  const k = 11;
  return (
    <svg viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <rect x={zero - 3.6 * k} y={30} width={7.2 * k} height={250} fill={C.hair} opacity={0.5} />
      <line x1={zero} x2={zero} y1={30} y2={280} stroke={C.ink} />
      <text x={zero} y={22} fontSize={11} textAnchor="middle" fill={C.muted}>
        0 (shaded: ±3.6 pts noise)
      </text>
      {steps.map((s, i) => {
        const p = ease(span(t, i * 0.18, i * 0.18 + 0.4));
        const w = s.gain * k * p;
        const y = 50 + i * 58;
        return (
          <g key={s.name}>
            <rect
              x={Math.min(zero, zero + w)}
              y={y}
              width={Math.abs(w)}
              height={30}
              fill={s.hi ? C.accent : C.muted}
            />
            <text x={4} y={y + 50} fontSize={11} fill={C.ink}>
              {s.name}
            </text>
            <text
              x={zero + Math.max(w, 0) + 6}
              y={y + 20}
              fontSize={12}
              fill={s.hi ? C.accent : C.muted}
            >{`${s.gain > 0 ? "+" : ""}${s.gain.toFixed(1)} pts`}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Animation({ step, live }: StepAnimProps) {
  const real = step.comparison ?? [];
  const example = real.length === 0;
  const rows = example ? EXAMPLE_ROWS : real;
  const findings = rows.filter(isFinding).length;
  return (
    <AnimStage
      stepId="c24"
      title="Which differences are real, and which are noise"
      live={live}
      liveScene={1}
      example={example}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Every run has a fuzzy box around its score. Only a run whose box clears the baseline's counts as faster.",
        },
        {
          title: "Every run vs the baseline",
          caption:
            "One row per run: a dot at its accuracy, a bar for its interval. Orange bars clear the baseline's noise; grey ones do not.",
        },
        {
          title: "Paired counts",
          caption:
            "Counting problems newly right against newly wrong on the same problems is sharper than comparing two separate intervals.",
        },
        {
          title: "What moved the score",
          caption:
            "In this project only the choice of model moved the score by far more than the noise; every fine-tune stayed within it.",
        },
      ]}
      facts={
        <p>
          {`${live ? "Comparing " : ""}${rows.length} runs, ${findings} outside the baseline's noise. `}
          {rows
            .slice(0, 9)
            .map(
              (r) =>
                `${label(r)}: ${pct(r.accuracy)} (${pct(r.interval_low)} to ${pct(r.interval_high)}${r.gain_pts === null ? "" : `, ${r.gain_pts > 0 ? "+" : ""}${r.gain_pts.toFixed(1)} pts`}, ${r.minutes} min)`,
            )
            .join("; ")}
          {". "}
          {
            "On 496 dev problems one score moves about ±3.6 points by luck; GRPO's +1.8 (26 newly right, 17 newly wrong, p = 0.22) is within noise."
          }
        </p>
      }
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Runners t={t} />
        ) : scene === 1 ? (
          <Forest rows={rows} t={t} />
        ) : scene === 2 ? (
          <Paired t={t} />
        ) : (
          <Ladder t={t} />
        )
      }
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
