/** Step c15's "See it" animation: answer format (lab lesson l09), worked steps vs the bare number. */
import {
  AnimStage,
  C,
  EXAMPLE_NOTE,
  SERIES,
  allEnded,
  ease,
  labLive,
  linePoints,
  lossSeries,
  num,
  pct,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabSample, LabVariantResult } from "@/lib/api";

/** A share with one decimal only when it needs one: 0.25 -> 25%, 0.0156 -> 1.6%. */
function p1(v: number): string {
  return pct(v, Math.abs(v * 100 - Math.round(v * 100)) < 0.05 ? 0 : 1);
}

const W = 720;
const H = 360;

interface Row {
  key: "steps" | "terse";
  label: string;
  accuracy: number;
  format: number;
  sample: LabSample | null;
  curve: Array<{ x: number; y: number }>;
  done: boolean;
}

function pick(results: LabVariantResult[], name: string, index: number) {
  return results.find((r) => r.name === name) ?? results[index] ?? null;
}

function rowFor(r: LabVariantResult | null, key: Row["key"], fallback: Row): Row {
  if (!r) return fallback;
  const s = r.summary;
  return {
    key,
    label: r.label || fallback.label,
    accuracy: s ? s.accuracy_after : fallback.accuracy,
    format: s ? s.format_rate_after : fallback.format,
    sample: s?.samples[0] ?? null,
    curve: lossSeries(r).train,
    done: s !== null,
  };
}

const EXAMPLE_ROWS: Row[] = [
  {
    key: "steps",
    label: "Step by step",
    accuracy: 0.12,
    format: 0.9,
    sample: null,
    curve: [],
    done: false,
  },
  {
    key: "terse",
    label: "Number only",
    accuracy: 0.06,
    format: 0.8,
    sample: null,
    curve: [],
    done: false,
  },
];

const EXAMPLE_CURVE = (k: number) =>
  Array.from({ length: 11 }, (_, i) => ({ x: i * 10, y: k + 1.6 * Math.exp(-i / 3) }));

function Animation({ step, lab, live }: StepAnimProps) {
  void step;
  const results = lab?.results ?? [];
  const hasData = results.some((r) => r.lines.length > 0 || r.summary !== null);
  const rows: Row[] = hasData
    ? [
        rowFor(pick(results, "step-by-step", 0), "steps", EXAMPLE_ROWS[0]),
        rowFor(pick(results, "terse", 1), "terse", EXAMPLE_ROWS[1]),
      ]
    : EXAMPLE_ROWS.map((r, i) => ({ ...r, curve: EXAMPLE_CURVE(i * 0.9) }));
  const [a, b] = rows;
  const lv = labLive(lab);
  const running = live && lv.running;

  const facts = (
    <>
      <p>
        {`${a.label}: accuracy ${p1(a.accuracy)}, format rate ${pct(a.format)}. ${b.label}: accuracy ${p1(b.accuracy)}, format rate ${pct(b.format)}. Losses of the two formats are measured over different texts, so only these two numbers compare.`}
        {hasData ? "" : ` ${EXAMPLE_NOTE}.`}
      </p>
      {running ? (
        <p>{`Training ${lv.variant ?? "a variant"}: step ${lv.step} of ${lv.total}, loss ${num(lv.loss)}.`}</p>
      ) : null}
      {rows.map((r) =>
        r.sample ? (
          <p key={r.key}>{`${r.label} answered: ${r.sample.after.slice(0, 160)}`}</p>
        ) : null,
      )}
    </>
  );

  return (
    <AnimStage
      stepId="c15"
      title="Worked steps or the bare number"
      live={live}
      liveScene={2}
      example={!hasData}
      facts={facts}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Two students get the same problem. One writes lines of working and then the answer. The other has to guess the number straight away. Writing is how a model gets room to think.",
        },
        {
          title: "Under the hood",
          caption:
            "The two target texts the model learns to write: many tokens for the steps, a few for the bare number. Their losses are measured over different text, so they cannot be compared.",
        },
        {
          title: "Training",
          caption:
            "The training loss of each format as the run goes. The curves sit at different levels because the texts differ, which says nothing about which format is better.",
        },
        {
          title: "Your numbers",
          caption:
            "Accuracy and format rate after training, the fair comparison, with one sample answer of each format.",
        },
      ]}
    >
      {({ scene, t }) => (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
        >
          {scene === 0 ? <Big t={t} /> : null}
          {scene === 1 ? <Strips t={t} /> : null}
          {scene === 2 ? <Curves t={t} rows={rows} running={running} lv={lv} /> : null}
          {scene === 3 ? <Numbers t={t} rows={rows} /> : null}
        </svg>
      )}
    </AnimStage>
  );
}

function Student({
  x,
  accent,
  title,
  t,
}: {
  x: number;
  accent: boolean;
  title: string;
  t: number;
}) {
  const col = accent ? C.accent : C.muted;
  const lines = accent ? ["3 + 2 = 5 apples", "5 + 4 = 9 apples", "9 - 1 = 8 left"] : [];
  return (
    <g>
      <text x={x} y={34} fontSize={14} fontWeight={600} fill={col}>
        {title}
      </text>
      <rect x={x} y={50} width={300} height={170} rx={6} fill={C.panel} stroke={col} />
      {lines.map((l, i) => {
        const p = ease(span(t, 0.1 + i * 0.2, 0.3 + i * 0.2));
        return (
          <text key={l} x={x + 14} y={86 + i * 28} fontSize={14} fill={C.ink} opacity={p}>
            {l}
          </text>
        );
      })}
      {!accent ? (
        <text x={x + 14} y={86} fontSize={14} fill={C.muted} opacity={ease(span(t, 0.2, 0.4))}>
          hmm ... 18?
        </text>
      ) : null}
      <text
        x={x + 14}
        y={accent ? 176 : 130}
        fontSize={16}
        fontWeight={700}
        fill={col}
        opacity={ease(span(t, accent ? 0.7 : 0.45, accent ? 0.85 : 0.6))}
      >
        #### 18
      </text>
      <text x={x} y={250} fontSize={13} fill={C.muted}>
        {accent ? "room to compute between the words" : "one jump, no room to compute"}
      </text>
    </g>
  );
}

function Big({ t }: { t: number }) {
  return (
    <g>
      <Student x={30} accent title="Worked steps" t={t} />
      <Student x={390} accent={false} title="Bare number" t={t} />
      <text x={W / 2} y={300} textAnchor="middle" fontSize={14} fill={C.ink}>
        A model writes one token at a time. The tokens it has written are its only scratch paper.
      </text>
    </g>
  );
}

const STEP_TOKENS = ["Tom", "has", "3", "+", "2", "=", "5", "5", "+", "4", "=", "9", "####", "9"];

function Strip({
  y,
  tokens,
  accent,
  label,
  t,
}: {
  y: number;
  tokens: string[];
  accent: boolean;
  label: string;
  t: number;
}) {
  const col = accent ? C.accent : C.muted;
  const w = 40;
  return (
    <g>
      <text x={30} y={y - 12} fontSize={13} fontWeight={600} fill={col}>
        {`${label}: ${tokens.length} tokens`}
      </text>
      {tokens.map((tok, i) => {
        const p = ease(span(t, (i / tokens.length) * 0.7, (i / tokens.length) * 0.7 + 0.2));
        return (
          <g key={`${tok}-${i}`} opacity={p}>
            <rect
              x={30 + i * (w + 4)}
              y={y}
              width={w}
              height={34}
              rx={4}
              fill={C.panel}
              stroke={col}
            />
            <text
              x={30 + i * (w + 4) + w / 2}
              y={y + 22}
              textAnchor="middle"
              fontSize={12}
              fill={C.ink}
            >
              {tok}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Strips({ t }: { t: number }) {
  const warn = ease(span(t, 0.75, 0.95));
  return (
    <g>
      <Strip y={50} tokens={STEP_TOKENS} accent label="Worked steps" t={t} />
      <Strip y={140} tokens={["####", "9"]} accent={false} label="Number only" t={t} />
      <g opacity={warn}>
        <rect x={30} y={230} width={660} height={70} rx={6} fill={C.panel} stroke={C.accent} />
        <text x={46} y={256} fontSize={14} fontWeight={600} fill={C.accent}>
          Do not compare the two losses
        </text>
        <text x={46} y={280} fontSize={13} fill={C.ink}>
          The loss is the average over each text, and the two texts are not the same text.
        </text>
      </g>
    </g>
  );
}

function Curves({
  t,
  rows,
  running,
  lv,
}: {
  t: number;
  rows: Row[];
  running: boolean;
  lv: ReturnType<typeof labLive>;
}) {
  const all = rows.flatMap((r) => r.curve);
  const xMax = Math.max(1, ...all.map((p) => p.x));
  const yMax = Math.max(1, ...all.map((p) => p.y));
  const box = { w: 640, h: 220, xMax, yMin: 0, yMax, pad: 8 };
  const shown = running ? 1 : ease(span(t, 0, 0.8));
  return (
    <g>
      <text x={40} y={26} fontSize={14} fontWeight={600} fill={C.ink}>
        Training loss (not comparable across formats)
      </text>
      <g transform="translate(40,40)">
        <rect width={640} height={220} fill="none" stroke={C.grid} />
        {rows.map((r, i) => {
          const upto = r.curve.filter((p) => p.x <= xMax * shown);
          return upto.length > 1 ? (
            <polyline
              key={r.key}
              points={linePoints(upto, box)}
              fill="none"
              stroke={r.key === "steps" ? C.accent : SERIES[1]}
              strokeWidth={r.key === "steps" ? 3 : 2}
              strokeDasharray={i ? "6 4" : undefined}
            />
          ) : null;
        })}
      </g>
      {rows.map((r, i) => (
        <text
          key={r.key}
          x={40 + i * 220}
          y={290}
          fontSize={13}
          fill={r.key === "steps" ? C.accent : SERIES[1]}
        >
          {`${r.key === "steps" ? "solid" : "dashed"}: ${r.label}`}
        </text>
      ))}
      <text x={40} y={316} fontSize={13} fill={C.muted}>
        {running
          ? `Now training ${lv.variant ?? ""}: step ${lv.step} of ${lv.total}`
          : "Lower is not better here: the two losses use different texts."}
      </text>
    </g>
  );
}

function Numbers({ t, rows }: { t: number; rows: Row[] }) {
  const p = ease(span(t, 0, 0.7));
  const maxV = Math.max(0.2, ...rows.flatMap((r) => [r.accuracy, r.format]));
  return (
    <g>
      {rows.map((r, i) => {
        const y = 30 + i * 150;
        const col = r.key === "steps" ? C.accent : SERIES[1];
        return (
          <g key={r.key}>
            <text x={40} y={y} fontSize={14} fontWeight={600} fill={col}>
              {r.label}
            </text>
            {[
              ["Accuracy", r.accuracy],
              ["Format rate", r.format],
            ].map(([name, v], j) => (
              <g key={String(name)}>
                <text x={40} y={y + 34 + j * 40} fontSize={13} fill={C.ink}>
                  {String(name)}
                </text>
                <rect
                  x={150}
                  y={y + 18 + j * 40}
                  width={Math.max(2, (Number(v) / maxV) * 420 * p)}
                  height={24}
                  fill={col}
                />
                <text
                  x={156 + (Number(v) / maxV) * 420 * p}
                  y={y + 36 + j * 40}
                  fontSize={13}
                  fill={C.ink}
                >
                  {p1(Number(v))}
                </text>
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
}

function allResultsEnded(results: LabVariantResult[]) {
  return allEnded(results);
}

const stepModule: StepModule = {
  Animation,
  guessReveal: (results, options) => {
    if (!allResultsEnded(results) || options.length < 3) return null;
    const s = pick(results, "step-by-step", 0)?.summary;
    const t = pick(results, "terse", 1)?.summary;
    if (!s || !t) return null;
    const diff = s.accuracy_after - t.accuracy_after;
    const idx = diff >= 0.005 ? 1 : diff <= -0.005 ? 0 : 2;
    const numbers = `Step by step scored ${p1(s.accuracy_after)} with a format rate of ${pct(s.format_rate_after)}; number only scored ${p1(t.accuracy_after)} with a format rate of ${pct(t.format_rate_after)}.`;
    const reasons = [
      "Here the bare number won, which can happen with a model this small: it makes fewer tokens to get wrong.",
      "Writing the steps gives the model tokens to compute with, so each step is an easy piece and the next words build on it.",
      "The gap is inside the noise of a small test, so the format did not matter much for this model.",
    ];
    return {
      right: options[idx],
      why: `${numbers} ${reasons[idx]} The dev losses are over different texts, so they say nothing about this.`,
    };
  },
};
export default stepModule;
