/** Step c18's "See it" animation: where a training step spends its time (AC12.5.14-AC12.5.16). */
import {
  AnimStage,
  C,
  SERIES,
  allEnded,
  ease,
  labLive,
  lerp,
  num,
  pct,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabLesson, LabSummary, LabVariantResult } from "@/lib/api";

const NAMES = ["tokenize-once", "by-length", "retokenize"] as const;
const LABELS = ["Tokenize once", "Group by length", "Tokenize every step"];

interface Row {
  name: string;
  label: string;
  sps: number;
  pad: number;
  re: number | null;
  tokenize: number;
  minutes: number | null;
  steps: number | null;
}

const EXAMPLE: Row[] = [
  {
    name: NAMES[0],
    label: LABELS[0],
    sps: 0.46,
    pad: 0.4,
    re: null,
    tokenize: 1.37,
    minutes: 0.5,
    steps: 60,
  },
  {
    name: NAMES[1],
    label: LABELS[1],
    sps: 0.4,
    pad: 0.07,
    re: null,
    tokenize: 1.37,
    minutes: 0.4,
    steps: 60,
  },
  {
    name: NAMES[2],
    label: LABELS[2],
    sps: 0.49,
    pad: 0.4,
    re: 0.03,
    tokenize: 1.37,
    minutes: 0.5,
    steps: 60,
  },
];

function toRow(name: string, label: string, s: LabSummary): Row {
  return {
    name,
    label,
    sps: s.seconds_per_step,
    pad: s.padding_fraction,
    re: s.retokenize_seconds_per_step,
    tokenize: s.tokenize_seconds,
    minutes: s.seconds / 60,
    steps: s.steps,
  };
}

function rowsOf(lab: LabLesson | null): { rows: Row[]; real: boolean } {
  const rows: Row[] = [];
  NAMES.forEach((name, i) => {
    const r = lab?.results.find((x) => x.name === name);
    if (r?.summary) rows.push(toRow(name, r.label || LABELS[i], r.summary));
  });
  if (rows.length === 0) return { rows: EXAMPLE, real: false };
  // Fill the missing variants from the example so the picture always has three bars.
  const full = NAMES.map((name, i) => rows.find((r) => r.name === name) ?? EXAMPLE[i]);
  return { rows: full, real: true };
}

const W = 720;
const H = 360;

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern
          id="c18-hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill={C.panel} />
          <line x1="0" y1="0" x2="0" y2="6" stroke={C.accent} strokeWidth="3" />
        </pattern>
      </defs>
      {children}
    </svg>
  );
}

const T = ({
  x,
  y,
  children,
  fill = C.ink,
  size = 13,
  anchor = "start",
  weight,
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  fill?: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
  weight?: number;
}) => (
  <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} fontWeight={weight}>
    {children}
  </text>
);

/** Scene 1: the kitchen. */
function Kitchen({ t }: { t: number }) {
  const dishes = 5;
  const lane = (y: number, once: boolean, title: string, hot: boolean) => {
    const p = span(t, hot ? 0.45 : 0.05, hot ? 1 : 0.7);
    const shown = Math.floor(ease(p) * (dishes * 2 + 1));
    const blocks: React.ReactNode[] = [];
    let x = 40;
    let n = 0;
    const add = (kind: "chop" | "cook") => {
      n += 1;
      if (n <= shown) {
        blocks.push(
          <rect
            key={n}
            x={x}
            y={y}
            width={kind === "chop" ? 44 : 60}
            height={46}
            rx={4}
            fill={kind === "chop" ? (hot ? C.accent : C.muted) : C.panel}
            stroke={kind === "chop" ? "none" : C.hair}
          />,
          <text
            key={`t${n}`}
            x={x + (kind === "chop" ? 22 : 30)}
            y={y + 28}
            fontSize={12}
            textAnchor="middle"
            fill={kind === "chop" ? C.bg : C.ink}
          >
            {kind === "chop" ? "chop" : "cook"}
          </text>,
        );
      }
      x += kind === "chop" ? 50 : 66;
    };
    if (once) add("chop");
    for (let i = 0; i < dishes; i++) {
      if (!once) add("chop");
      add("cook");
    }
    return (
      <g>
        <T x={40} y={y - 12} weight={600} fill={hot ? C.accent : C.ink}>
          {title}
        </T>
        {blocks}
      </g>
    );
  };
  return (
    <Svg>
      <T x={W / 2} y={30} anchor="middle" size={15} weight={600}>
        Cooking five dishes from the same vegetables
      </T>
      {lane(100, true, "Chop everything once, then cook five dishes", false)}
      {lane(220, false, "Chop again for every dish (tokenize every step)", true)}
      <T x={40} y={330} fill={C.muted}>
        Chopping is the data work. It is small, but doing it again and again adds up.
      </T>
    </Svg>
  );
}

const RANDOM_LENS = [4, 11, 6, 12, 3, 8];
const GROUPED_LENS = [11, 12, 12, 11, 12, 12];

/** Scene 2: padding in a batch. */
function Padding({ t, rows }: { t: number; rows: Row[] }) {
  const cols = 12;
  const cell = 24;
  const panel = (x0: number, lens: number[], title: string, fraction: number, hot: boolean) => {
    const cells: React.ReactNode[] = [];
    const shownRows = ease(span(t, hot ? 0.3 : 0, hot ? 1 : 0.7)) * lens.length;
    lens.forEach((len, r) => {
      const rowP = Math.max(0, Math.min(1, shownRows - r));
      for (let c = 0; c < cols; c++) {
        const real = c < len;
        const o = c / cols < rowP ? 1 : 0;
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={x0 + c * (cell + 1)}
            y={90 + r * (cell + 4)}
            width={cell}
            height={cell}
            rx={2}
            opacity={o}
            fill={real ? C.muted : "url(#c18-hatch)"}
            stroke={real ? "none" : C.accent}
            strokeWidth={0.6}
          />,
        );
      }
    });
    return (
      <g>
        <T x={x0} y={62} weight={600}>
          {title}
        </T>
        {cells}
        <T x={x0} y={90 + lens.length * (cell + 4) + 22} fill={hot ? C.accent : C.ink} weight={600}>
          {`Padding: ${pct(fraction)} of the places`}
        </T>
      </g>
    );
  };
  return (
    <Svg>
      <T x={W / 2} y={28} anchor="middle" size={15} weight={600}>
        One batch, one row per example, one cell per token
      </T>
      {panel(20, RANDOM_LENS, "Random batches", rows[0].pad, true)}
      {panel(380, GROUPED_LENS, "Grouped by length", rows[1].pad, false)}
      <T x={20} y={346} fill={C.muted}>
        Hatched orange cells are padding: computed, then thrown away.
      </T>
    </Svg>
  );
}

/** Scene 3: the time of one step. */
function StepTime({ t, rows }: { t: number; rows: Row[] }) {
  const max = Math.max(...rows.map((r) => r.sps + (r.re ?? 0)), 0.01);
  const x0 = 150;
  const wMax = 520;
  const grow = ease(span(t, 0, 0.6));
  return (
    <Svg>
      <T x={W / 2} y={28} anchor="middle" size={15} weight={600}>
        Seconds in one training step
      </T>
      {rows.map((r, i) => {
        const y = 60 + i * 66;
        const scale = (wMax / max) * grow;
        const useful = r.sps * (1 - r.pad) * scale;
        const waste = r.sps * r.pad * scale;
        const re = (r.re ?? 0) * scale;
        return (
          <g key={r.name}>
            <T x={10} y={y + 24} size={12}>
              {r.label}
            </T>
            <rect x={x0} y={y} width={useful} height={36} fill={C.muted} />
            <rect
              x={x0 + useful}
              y={y}
              width={waste}
              height={36}
              fill="url(#c18-hatch)"
              stroke={C.accent}
              strokeWidth={0.6}
            />
            <rect x={x0 + useful + waste} y={y} width={re} height={36} fill={C.accent} />
            <T x={x0 + useful + waste + re + 6} y={y + 24} size={12} fill={C.ink}>
              {`${num(r.sps + (r.re ?? 0), 2)} s`}
            </T>
          </g>
        );
      })}
      <g opacity={ease(span(t, 0.6, 0.9))}>
        <rect x={x0} y={266} width={14} height={14} fill={C.muted} />
        <T x={x0 + 20} y={278} size={12}>
          model work (forward, backward, update)
        </T>
        <rect
          x={x0 + 300}
          y={266}
          width={14}
          height={14}
          fill="url(#c18-hatch)"
          stroke={C.accent}
          strokeWidth={0.6}
        />
        <T x={x0 + 320} y={278} size={12}>
          padding share
        </T>
        <rect x={x0} y={288} width={14} height={14} fill={C.accent} />
        <T x={x0 + 20} y={300} size={12}>
          {`tokenizing again: +${num(rows[2].re, 2)} s per step`}
        </T>
        <rect x={x0 + 300} y={288} width={60} height={14} rx={3} fill={C.panel} stroke={C.accent} />
        <T x={x0 + 370} y={300} size={12}>
          {`tokenize once: ${num(rows[0].tokenize, 2)} s, paid one time`}
        </T>
      </g>
    </Svg>
  );
}

/** Scene 4: the numbers, and the running variant. */
function Numbers({
  t,
  rows,
  live,
  lab,
}: {
  t: number;
  rows: Row[];
  live: ReturnType<typeof labLive>;
  lab: LabLesson | null;
}) {
  const cols = [10, 210, 310, 430, 560];
  const running = live.running
    ? (lab?.results.find((r) => r.name === live.variant)?.label ?? live.variant)
    : null;
  return (
    <Svg>
      <T x={W / 2} y={28} anchor="middle" size={15} weight={600}>
        Your numbers
      </T>
      {["Variant", "Seconds per step", "Padding", "Minutes", "Steps"].map((h, i) => (
        <T key={h} x={cols[i]} y={62} size={12} fill={C.muted}>
          {h}
        </T>
      ))}
      {rows.map((r, i) => {
        const y = 94 + i * 38;
        const o = ease(span(t, i * 0.15, 0.4 + i * 0.15));
        return (
          <g key={r.name} opacity={o}>
            <rect x={6} y={y - 20} width={W - 12} height={32} rx={4} fill={C.panel} />
            <rect x={6} y={y - 20} width={4} height={32} fill={SERIES[i]} />
            <T x={cols[0] + 8} y={y}>
              {r.label}
            </T>
            <T x={cols[1]} y={y}>{`${num(r.sps, 2)} s`}</T>
            <T x={cols[2]} y={y} fill={i === 0 || i === 1 ? C.accent : C.ink}>
              {pct(r.pad)}
            </T>
            <T x={cols[3]} y={y}>
              {num(r.minutes, 1)}
            </T>
            <T x={cols[4]} y={y}>
              {r.steps === null ? "0" : String(r.steps)}
            </T>
          </g>
        );
      })}
      {running ? (
        <g>
          <T x={10} y={236} weight={600} fill={C.accent}>{`Now running: ${running}`}</T>
          <T x={10} y={260}>{`step ${live.step} of ${live.total}`}</T>
          <rect x={10} y={272} width={W - 20} height={10} rx={5} fill={C.panel} stroke={C.hair} />
          <rect
            x={10}
            y={272}
            rx={5}
            height={10}
            width={lerp(0, W - 20, live.total > 0 ? live.step / live.total : 0)}
            fill={C.accent}
          />
        </g>
      ) : (
        <T x={10} y={250} fill={C.muted}>
          {`One-time tokenize: ${num(rows[0].tokenize, 2)} s. Tokenizing every step adds ${num(rows[2].re, 2)} s to each step.`}
        </T>
      )}
    </Svg>
  );
}

function Animation({ lab, live }: StepAnimProps) {
  const { rows, real } = rowsOf(lab);
  const ll = labLive(lab);
  const isLive = live || ll.running;
  const waste = rows[0].sps * rows[0].pad;
  return (
    <AnimStage
      stepId="c18"
      title="Where a training step spends its time"
      live={isLive}
      liveScene={3}
      example={!real}
      height={380}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Chopping all the vegetables once before cooking beats chopping again for every dish. Data work is the chopping; the model's pass is the cooking.",
        },
        {
          title: "Padding in a batch",
          caption: `Examples in a batch are padded to the longest one. Random batches waste ${pct(rows[0].pad)} of the places on padding; batches grouped by length waste ${pct(rows[1].pad)}.`,
        },
        {
          title: "One step's time",
          caption: `Tokenizing again adds only ${num(rows[2].re, 2)} s to a step of ${num(rows[0].sps, 2)} s, while the padding share is about ${num(waste, 2)} s.`,
        },
        {
          title: "Your numbers",
          caption:
            "Seconds per step, padding fraction and minutes for each variant, from the lesson's runs.",
        },
      ]}
      facts={
        <p>
          {`Seconds per step: ${num(rows[0].sps, 2)} (tokenize once), ${num(rows[1].sps, 2)} (grouped by length), ${num(rows[2].sps, 2)} (tokenize every step). Padding: ${pct(rows[0].pad)} against ${pct(rows[1].pad)}. Tokenize seconds, paid once: ${num(rows[0].tokenize, 2)}. On the GPU the model's pass is short, so data handling shows more than it would on a CPU.`}
        </p>
      }
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Kitchen t={t} />
        ) : scene === 1 ? (
          <Padding t={t} rows={rows} />
        ) : scene === 2 ? (
          <StepTime t={t} rows={rows} />
        ) : (
          <Numbers t={t} rows={rows} live={ll} lab={lab} />
        )
      }
    </AnimStage>
  );
}

function guessReveal(results: LabVariantResult[], options: string[]) {
  if (!allEnded(results) || options.length < 2) return null;
  const sum = (name: string) => results.find((r) => r.name === name)?.summary ?? null;
  const once = sum("tokenize-once");
  const grouped = sum("by-length");
  const again = sum("retokenize");
  if (!once || !grouped || !again) return null;
  const re = again.retokenize_seconds_per_step ?? 0;
  const waste = once.seconds_per_step * once.padding_fraction;
  const right = re > waste ? options[0] : options[1];
  const why =
    right === options[1]
      ? `Tokenizing again added only ${num(re, 2)} s to a step of ${num(once.seconds_per_step, 2)} s. Padding took ${pct(once.padding_fraction)} of the places in random batches, about ${num(waste, 2)} s of each step, and grouping by length cut it to ${pct(grouped.padding_fraction)} (${num(grouped.seconds_per_step, 2)} s per step). Padded places go through the whole model pass and are thrown away; tokenizing is a small fixed cost.`
      : `Tokenizing again added ${num(re, 2)} s to each step, more than the padding share of about ${num(waste, 2)} s (padding ${pct(once.padding_fraction)} of the places). On this fast setup data handling is a big part of a step, so tokenize once and keep the padding low as well.`;
  return { right, why };
}

const stepModule: StepModule = { Animation, guessReveal };
export default stepModule;
