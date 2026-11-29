/** Step c01 "How a base model is scored": from one problem, to the prompt, to the number, to the doubt. */
import { AnimStage, C, ease, lerp, num, span } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";

const EXAMPLE = { accuracy: 0.53, low: 0.43, high: 0.63, minutes: 3.5 };
const TOTAL = 100;

/** Cell i is right when its slot falls under the right count: exactly `right` ticks, spread evenly. */
const isRight = (i: number, right: number) => (i * 7919) % 100 < right;

const pctNum = (v: number) => `${Math.round(v * 100)}`;

function Card({
  x,
  y,
  w,
  h,
  label,
  accent = false,
  opacity = 1,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  accent?: boolean;
  opacity?: number;
}) {
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={4}
        fill={C.panel}
        stroke={accent ? C.accent : C.hair}
        strokeWidth={accent ? 2 : 1}
      />
      <text x={x + 8} y={y + h / 2 + 4} fontSize={12} fill={accent ? C.accent : C.ink}>
        {label}
      </text>
    </g>
  );
}

/** The 10 x 10 grid of problems: `shown` cells have a verdict, `scored` (live) are tinted only. */
function Grid({
  x,
  y,
  size,
  right,
  shown,
  tint = 0,
}: {
  x: number;
  y: number;
  size: number;
  right: number;
  shown: number;
  tint?: number;
}) {
  const cell = size / 10;
  return (
    <g>
      {Array.from({ length: TOTAL }, (_, i) => {
        const cx = x + (i % 10) * cell;
        const cy = y + Math.floor(i / 10) * cell;
        const done = i < shown;
        const ok = isRight(i, right);
        return (
          <rect
            key={i}
            x={cx + 1}
            y={cy + 1}
            width={cell - 2}
            height={cell - 2}
            rx={2}
            fill={done ? (ok ? C.ok : C.danger) : C.grid}
            opacity={done ? 0.9 : i < tint ? 0.55 : 0.3}
          />
        );
      })}
    </g>
  );
}

const TOKENS = [
  {
    t: "Ann",
    c: [
      ["Ann", 0.5],
      ["She", 0.2],
      ["16", 0.1],
      ["The", 0.08],
    ],
  },
  {
    t: " sells",
    c: [
      [" sells", 0.55],
      [" has", 0.2],
      [" bakes", 0.1],
      [" eats", 0.07],
    ],
  },
  {
    t: " 16-7",
    c: [
      [" 16-7", 0.4],
      [" 9", 0.3],
      [" 7", 0.15],
      [" 16", 0.1],
    ],
  },
  {
    t: "=9",
    c: [
      ["=9", 0.6],
      ["=8", 0.2],
      ["=10", 0.1],
      ["=7", 0.05],
    ],
  },
  {
    t: " ####",
    c: [
      [" ####", 0.5],
      [" So", 0.25],
      ["\\n", 0.15],
      [" The", 0.05],
    ],
  },
  {
    t: " 18",
    c: [
      [" 18", 0.62],
      [" 9", 0.2],
      [" 16", 0.1],
      [" 2", 0.04],
    ],
  },
] as const;

function Scene0({ t, right, shown }: { t: number; right: number; shown: number }) {
  const cardP = ease(span(t, 0, 0.25));
  const gridShown = Math.floor(span(t, 0.3, 1) * shown);
  return (
    <g>
      <Card x={lerp(10, 90, cardP)} y={150} w={150} h={50} label="a problem" accent={cardP < 1} />
      <rect x={250} y={120} width={110} height={110} rx={8} fill={C.panel} stroke={C.hair} />
      <text x={305} y={180} fontSize={13} fill={C.ink} textAnchor="middle">
        the model
      </text>
      <path d="M240 175 H250 M360 175 H395" stroke={C.muted} strokeWidth={2} />
      <text x={377} y={165} fontSize={11} fill={C.muted} textAnchor="middle">
        answer
      </text>
      <Grid x={400} y={40} size={260} right={right} shown={gridShown} />
      <text x={530} y={320} fontSize={12} fill={C.ink} textAnchor="middle">
        100 problems: a tick or a cross each
      </text>
      <text x={530} y={30} fontSize={12} fill={C.accent} textAnchor="middle">
        accuracy = ticks / 100
      </text>
    </g>
  );
}

function Scene1({ t }: { t: number }) {
  const labels = [
    "Q: 3 apples ... #### 7",
    "Q: a train ... #### 120",
    "Q: Tom buys ... #### 15",
    "Q: a farm ... #### 42",
  ];
  const newP = ease(span(t, 0.7, 0.9));
  return (
    <g>
      {labels.map((l, i) => {
        const p = ease(span(t, i * 0.15, i * 0.15 + 0.2));
        return (
          <Card
            key={l}
            x={150}
            y={lerp(-50, 30 + i * 52, p)}
            w={320}
            h={42}
            label={l}
            opacity={p}
          />
        );
      })}
      <Card
        x={150}
        y={lerp(380, 250, newP)}
        w={320}
        h={42}
        label="Q: Ann sells ...  A:"
        accent
        opacity={newP}
      />
      <path d="M480 40 V230" stroke={C.muted} strokeWidth={1} />
      <text x={490} y={100} fontSize={12} fill={C.ink}>
        4 solved examples
      </text>
      <text x={490} y={118} fontSize={11} fill={C.muted}>
        (always the same four)
      </text>
      <text x={490} y={270} fontSize={12} fill={C.accent}>
        the new problem
      </text>
      {t > 0.88 ? (
        <text x={360} y={338} fontSize={13} fill={C.accent} textAnchor="middle">
          The model only continues this text.
        </text>
      ) : null}
    </g>
  );
}

function Scene2({ t }: { t: number }) {
  const count = Math.min(TOKENS.length, Math.floor(t * (TOKENS.length + 0.5)) + 1);
  const cur = TOKENS[count - 1];
  const bars = cur.c;
  return (
    <g>
      <text x={30} y={28} fontSize={12} fill={C.ink}>
        Next-token candidates (greedy: the tallest wins)
      </text>
      {bars.map(([label, p], i) => (
        <g key={`${count}-${label}`}>
          <rect
            x={60 + i * 120}
            y={190 - p * 220}
            width={80}
            height={p * 220}
            fill={i === 0 ? C.accent : C.hair}
          />
          <text
            x={100 + i * 120}
            y={208}
            fontSize={12}
            textAnchor="middle"
            fill={i === 0 ? C.accent : C.muted}
          >
            {label}
          </text>
          <text
            x={100 + i * 120}
            y={184 - p * 220}
            fontSize={11}
            textAnchor="middle"
            fill={C.muted}
          >
            {Math.round(p * 100)}%
          </text>
        </g>
      ))}
      <line x1={30} x2={690} y1={236} y2={236} stroke={C.hair} />
      {TOKENS.slice(0, count).map((tk, i) => {
        const tx = 30 + TOKENS.slice(0, i).reduce((acc, prev) => acc + prev.t.length * 11 + 10, 0);
        const last = i === count - 1;
        return (
          <g key={tk.t}>
            <rect
              x={tx - 3}
              y={254}
              width={tk.t.length * 11 + 6}
              height={30}
              rx={3}
              fill={C.panel}
              stroke={last ? C.accent : C.hair}
            />
            <text x={tx} y={274} fontSize={14} fill={last ? C.accent : C.ink}>
              {tk.t}
            </text>
          </g>
        );
      })}
      {count === TOKENS.length ? (
        <text x={30} y={324} fontSize={13} fill={C.ink}>
          The last line of the answer: #### 18
        </text>
      ) : null}
    </g>
  );
}

function Scene3({ t }: { t: number }) {
  const pull = ease(span(t, 0.1, 0.5));
  const match = span(t, 0.65, 0.8) > 0;
  return (
    <g>
      <text x={40} y={80} fontSize={14} fill={C.muted}>
        ... 16 - 7 = 9, 9 x 2 = 18
      </text>
      <text x={40} y={110} fontSize={14} fill={C.ink}>
        ####{" "}
        <tspan fill={C.accent} fontWeight={700}>
          18
        </tspan>
      </text>
      <path d="M100 118 L100 150" stroke={C.accent} strokeWidth={2} opacity={pull} />
      <rect
        x={lerp(75, 200, pull)}
        y={150}
        width={80}
        height={44}
        rx={4}
        fill={C.panel}
        stroke={C.accent}
        strokeWidth={2}
      />
      <text x={lerp(115, 240, pull)} y={179} fontSize={20} fill={C.accent} textAnchor="middle">
        18
      </text>
      <text x={lerp(115, 240, pull)} y={216} fontSize={11} fill={C.muted} textAnchor="middle">
        the model's number
      </text>
      <rect x={400} y={150} width={80} height={44} rx={4} fill={C.panel} stroke={C.hair} />
      <text x={440} y={179} fontSize={20} fill={C.ink} textAnchor="middle">
        18
      </text>
      <text x={440} y={216} fontSize={11} fill={C.muted} textAnchor="middle">
        the right answer
      </text>
      <text x={320} y={178} fontSize={22} fill={C.muted} textAnchor="middle">
        =?
      </text>
      {match ? (
        <g>
          <circle cx={580} cy={172} r={28} fill={C.ok} opacity={0.9} />
          <path d="M566 172 L576 183 L596 160" stroke={C.bg} strokeWidth={5} fill="none" />
          <text x={580} y={226} fontSize={12} fill={C.ok} textAnchor="middle">
            exact match: one tick
          </text>
        </g>
      ) : null}
      <text x={40} y={300} fontSize={12} fill={C.ink}>
        Only the final number counts, and it must match exactly.
      </text>
    </g>
  );
}

interface Numbers {
  accuracy: number;
  low: number;
  high: number;
  minutes: number | null;
}

function Scene4({
  t,
  n,
  live,
  scored,
  total,
  stateText,
}: {
  t: number;
  n: Numbers;
  live: boolean;
  scored: number;
  total: number;
  stateText: string;
}) {
  const right = Math.round(n.accuracy * TOTAL);
  const shown = live
    ? Math.round((scored / Math.max(1, total)) * TOTAL)
    : Math.floor(span(t, 0, 0.5) * TOTAL);
  const barX = 330;
  const barW = 340;
  const bx = (v: number) => barX + v * barW;
  const band = ease(span(t, 0.5, 0.8));
  return (
    <g>
      <Grid
        x={20}
        y={30}
        size={260}
        right={right}
        shown={live ? 0 : shown}
        tint={live ? shown : 0}
      />
      {live ? (
        <text x={150} y={320} fontSize={12} fill={C.accent} textAnchor="middle">
          {stateText}
        </text>
      ) : (
        <text x={150} y={320} fontSize={12} fill={C.ink} textAnchor="middle">
          {`${right} of 100 right`}
        </text>
      )}
      {live ? null : (
        <g>
          <text x={barX} y={50} fontSize={34} fill={C.ink}>
            {`${pctNum(n.accuracy)} %`}
          </text>
          <line x1={barX} x2={barX + barW} y1={150} y2={150} stroke={C.hair} strokeWidth={2} />
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <text key={v} x={bx(v)} y={188} fontSize={11} fill={C.muted} textAnchor="middle">
              {`${v * 100}`}
            </text>
          ))}
          <rect
            x={bx(n.low)}
            y={136}
            width={(bx(n.high) - bx(n.low)) * band}
            height={28}
            fill={C.accent}
            opacity={0.45}
          />
          <circle cx={bx(n.accuracy)} cy={150} r={7} fill={C.ink} />
          <text
            x={bx(n.low)}
            y={126}
            fontSize={12}
            fill={C.accent}
            textAnchor="middle"
            opacity={band}
          >
            {pctNum(n.low)}
          </text>
          <text
            x={bx(n.high)}
            y={126}
            fontSize={12}
            fill={C.accent}
            textAnchor="middle"
            opacity={band}
          >
            {pctNum(n.high)}
          </text>
          <text x={barX} y={226} fontSize={12} fill={C.accent} opacity={band}>
            95 % interval: {pctNum(n.low)} to {pctNum(n.high)}
          </text>
          <text x={barX} y={248} fontSize={12} fill={C.ink} opacity={band}>
            A difference smaller than this is not a finding.
          </text>
          <text x={barX} y={290} fontSize={12} fill={C.muted}>
            {n.minutes !== null
              ? `Took ${num(n.minutes, 1)} minutes.`
              : "Run time not measured yet."}
          </text>
        </g>
      )}
      {live ? (
        <text x={barX} y={150} fontSize={14} fill={C.ink}>
          The accuracy appears when all problems are scored.
        </text>
      ) : null}
    </g>
  );
}

function Animation({ step, live, status }: StepAnimProps) {
  const run = step.runs[0];
  const real =
    run !== undefined &&
    run.accuracy !== null &&
    Number.isFinite(run.accuracy) &&
    (run.state === "finished" || run.state === "stopped");
  const n: Numbers = real
    ? {
        accuracy: run.accuracy as number,
        low: run.interval_low ?? Math.max(0, (run.accuracy as number) - 0.1),
        high: run.interval_high ?? Math.min(1, (run.accuracy as number) + 0.1),
        minutes: run.minutes,
      }
    : {
        accuracy: EXAMPLE.accuracy,
        low: EXAMPLE.low,
        high: EXAMPLE.high,
        minutes: EXAMPLE.minutes,
      };
  const ev = status?.evaluation ?? null;
  const scored = ev?.scored ?? 0;
  const total = ev?.total ?? TOTAL;
  const stateWord = run?.state === "queued" ? "queued, waiting for the GPU" : "loading the model";
  const stateText = ev ? `Scoring: ${scored} of ${total} problems` : `Run ${stateWord}`;
  const right = Math.round(n.accuracy * TOTAL);

  return (
    <AnimStage
      stepId="c01"
      title="From 100 problems to one accuracy"
      live={live}
      liveScene={4}
      example={!real && !live}
      height={380}
      scenes={[
        {
          title: "The big picture",
          caption:
            "A problem goes into the model, an answer comes out, and a tick or a cross lands in a grid of 100 problems. The accuracy is the share of ticks.",
        },
        {
          title: "The prompt",
          caption:
            "Four solved examples are placed above the new problem. A base model only continues text, so the examples show it the format to continue.",
        },
        {
          title: "Greedy decoding",
          caption:
            "The model writes one token at a time and always takes the tallest bar (orange), so the same prompt gives the same answer. It ends with the line #### 18.",
          ms: 7000,
        },
        {
          title: "The scorer",
          caption:
            "The scorer pulls the final number after #### and compares it with the right answer. A match is a tick.",
        },
        {
          title: "Your numbers",
          caption: live
            ? "Scoring is going now: the grid fills as each problem is scored."
            : `The grid fills to ${right} right of 100. The orange band is the 95 % interval, from ${pctNum(n.low)} to ${pctNum(n.high)}.`,
        },
      ]}
      facts={
        live ? (
          <p>{`${stateText}. The reference run on 496 dev problems gave 59.7 % (plus or minus 4 points).`}</p>
        ) : (
          <p>
            {`Accuracy ${pctNum(n.accuracy)} % (${right} of 100), 95 % interval ${pctNum(n.low)} to ${pctNum(n.high)} %, ${n.minutes !== null ? `${num(n.minutes, 1)} minutes` : "minutes not measured"}. `}
            The project's reference run on 496 dev problems gave 59.7 % (plus or minus 4 points) for
            Qwen3-0.6B-Base.
          </p>
        )
      }
    >
      {({ scene, t }) => (
        <svg
          viewBox="0 0 720 360"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
        >
          {scene === 0 ? <Scene0 t={t} right={right} shown={TOTAL} /> : null}
          {scene === 1 ? <Scene1 t={t} /> : null}
          {scene === 2 ? <Scene2 t={t} /> : null}
          {scene === 3 ? <Scene3 t={t} /> : null}
          {scene === 4 ? (
            <Scene4 t={t} n={n} live={live} scored={scored} total={total} stateText={stateText} />
          ) : null}
        </svg>
      )}
    </AnimStage>
  );
}

const stepModule: StepModule = { Animation };
export default stepModule;
