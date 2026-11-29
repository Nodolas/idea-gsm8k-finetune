/**
 * Step c14 "What the loss counts": the See it animation and the guess reveal (lab lesson l08).
 *
 * Scenes: 1 the grader stamps only the answer words (or every word); 2 the masking close-up (question
 * tokens ignored, one loss bar per answer token, the average over those); 3 the real curves of both
 * variants (the dev loss is comparable, the training loss is not); 4 the numbers of the run.
 */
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
  pct,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabLesson, LabVariantResult } from "@/lib/api";

const QUESTION = ["Tom", "has", "3", "apples", "and", "buys", "2", "more", ".", "How", "many"];
const ANSWER = ["3", "+", "2", "=", "5", "####", "5"];
const TOKENS = [...QUESTION, ...ANSWER];
/** Example per-token losses of the answer words (made up, only for the close-up). */
const TOKEN_LOSS = [2.1, 1.2, 0.9, 1.4, 0.6, 1.8, 0.5];
const X0 = 22;
const STEP = 43;
const CHIP_W = 41;

const ANSWER_ONLY = "answer-only";
const WHOLE_TEXT = "whole-text";

function pick(results: LabVariantResult[] | undefined, name: string, index: number) {
  return results?.find((r) => r.name === name) ?? results?.[index] ?? null;
}

type Pt = { x: number; y: number };

/** Made-up curves for when no run exists yet. */
function exampleCurves(whole: boolean): { train: Pt[]; dev: Pt[]; total: number } {
  const train: Pt[] = [];
  for (let s = 5; s <= 40; s += 5) {
    const base = 2.6 * Math.exp(-s / 22) + 1.1;
    train.push({ x: s, y: whole ? base + 0.45 : base });
  }
  const dev = [0, 20, 40].map((s) => ({
    x: s,
    y: 2.8 * Math.exp(-s / 30) + 1.2 + (whole ? 0.06 : 0),
  }));
  return { train, dev, total: 40 };
}

function Chip({ i, state }: { i: number; state: "plain" | "counted" | "ignored" }) {
  const x = X0 + i * STEP;
  const counted = state === "counted";
  return (
    <g opacity={state === "ignored" ? 0.55 : 1}>
      <rect
        x={x}
        y={0}
        width={CHIP_W}
        height={30}
        rx={4}
        fill={counted ? C.accent : C.panel}
        fillOpacity={counted ? 0.28 : 1}
        stroke={counted ? C.accent : C.hair}
        strokeWidth={counted ? 1.5 : 1}
        strokeDasharray={state === "ignored" ? "3 3" : undefined}
      />
      <text
        x={x + CHIP_W / 2}
        y={19}
        textAnchor="middle"
        fontSize={11}
        fill={counted ? C.ink : C.muted}
      >
        {TOKENS[i]}
      </text>
    </g>
  );
}

function GradeRow({ y, label, all, p }: { y: number; label: string; all: boolean; p: number }) {
  const reached = Math.floor(p * TOKENS.length);
  const counts = all ? TOKENS.length : ANSWER.length;
  return (
    <g transform={`translate(0 ${y})`}>
      <text x={X0} y={-14} fontSize={13} fontWeight={600} fill={all ? C.ink : C.accent}>
        {label}
      </text>
      <g transform="translate(0 0)">
        {TOKENS.map((tok, i) => {
          const isAnswer = i >= QUESTION.length;
          const stamped = i < reached;
          const state = !stamped ? "plain" : all || isAnswer ? "counted" : "ignored";
          return <Chip key={`${tok}-${i}`} i={i} state={state} />;
        })}
      </g>
      {p < 1 ? (
        <g transform={`translate(${X0 + p * TOKENS.length * STEP - 6} -22)`}>
          <polygon points="0,0 12,0 6,10" fill={C.accent} />
        </g>
      ) : null}
      <line x1={X0} x2={X0 + QUESTION.length * STEP - 3} y1={40} y2={40} stroke={C.muted} />
      <text x={X0} y={56} fontSize={11} fill={C.muted}>
        question
      </text>
      <line
        x1={X0 + QUESTION.length * STEP}
        x2={X0 + TOKENS.length * STEP - 3}
        y1={40}
        y2={40}
        stroke={C.accent}
      />
      <text x={X0 + QUESTION.length * STEP} y={56} fontSize={11} fill={C.accent}>
        answer
      </text>
      <text
        x={X0 + TOKENS.length * STEP - 3}
        y={74}
        textAnchor="end"
        fontSize={12}
        fill={C.ink}
        opacity={span(p, 0.9, 1)}
      >
        {`${counts} of ${TOKENS.length} words count in the loss`}
      </text>
    </g>
  );
}

function SceneBigPicture({ t }: { t: number }) {
  const p = ease(span(t, 0.05, 0.9));
  return (
    <svg viewBox="0 0 800 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <GradeRow y={60} label="Answer words only: the grader marks the answer" all={false} p={p} />
      <GradeRow y={210} label="Question and answer: the grader marks every word" all p={p} />
    </svg>
  );
}

function SceneMasking({ t }: { t: number }) {
  const grow = ease(span(t, 0.1, 0.7));
  const avg = TOKEN_LOSS.reduce((a, b) => a + b, 0) / TOKEN_LOSS.length;
  const base = 290;
  const scale = 46;
  const qx = X0;
  const qw = QUESTION.length * STEP - 3;
  return (
    <svg viewBox="0 0 800 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(0 20)">
        {TOKENS.map((tok, i) => (
          <Chip key={`${tok}-${i}`} i={i} state={i < QUESTION.length ? "ignored" : "counted"} />
        ))}
      </g>
      <rect
        x={qx}
        y={80}
        width={qw}
        height={110}
        rx={6}
        fill="none"
        stroke={C.hair}
        strokeDasharray="4 4"
      />
      <text
        x={qx + qw / 2}
        y={125}
        textAnchor="middle"
        fontSize={20}
        fontWeight={600}
        fill={C.muted}
      >
        -100
      </text>
      <text x={qx + qw / 2} y={148} textAnchor="middle" fontSize={12} fill={C.muted}>
        ignored: the model reads
      </text>
      <text x={qx + qw / 2} y={165} textAnchor="middle" fontSize={12} fill={C.muted}>
        these words but is not graded on them
      </text>
      <line x1={X0} x2={X0 + TOKENS.length * STEP - 3} y1={base} y2={base} stroke={C.hair} />
      {ANSWER.map((tok, k) => {
        const i = QUESTION.length + k;
        const cx = X0 + i * STEP + CHIP_W / 2;
        const h = TOKEN_LOSS[k] * scale * grow;
        return (
          <g key={`${tok}-${k}`}>
            <line
              x1={cx}
              x2={cx}
              y1={54}
              y2={base - TOKEN_LOSS[k] * scale}
              stroke={C.hair}
              strokeDasharray="2 3"
            />
            <rect
              x={cx - 12}
              y={base - h}
              width={24}
              height={h}
              fill={C.accent}
              fillOpacity={0.85}
            />
            <text x={cx} y={base + 15} textAnchor="middle" fontSize={11} fill={C.muted}>
              {num(TOKEN_LOSS[k], 1)}
            </text>
          </g>
        );
      })}
      <g opacity={span(t, 0.7, 0.9)}>
        <line
          x1={X0 + QUESTION.length * STEP - 6}
          x2={X0 + TOKENS.length * STEP}
          y1={base - avg * scale}
          y2={base - avg * scale}
          stroke={C.ink}
          strokeDasharray="5 4"
        />
        <text
          x={X0 + QUESTION.length * STEP - 8}
          y={base - avg * scale - 6}
          textAnchor="end"
          fontSize={12}
          fill={C.ink}
        >
          {`loss = average of the ${ANSWER.length} bars = ${num(avg, 2)}`}
        </text>
      </g>
      <text x={X0} y={335} fontSize={11} fill={C.muted}>
        Question and answer would average all 18 words, so the question words would pull on the loss
        too.
      </text>
    </svg>
  );
}

interface CurveSet {
  name: string;
  label: string;
  color: string;
  train: Pt[];
  dev: Pt[];
}

function SceneCurves({
  t,
  curves,
  total,
  live,
  status,
}: {
  t: number;
  curves: CurveSet[];
  total: number;
  live: string | null;
  status: string;
}) {
  const box = { w: 700, h: 230, xMax: Math.max(1, total), yMin: 0, yMax: 1, pad: 6 };
  const all = curves.flatMap((c) => [...c.train, ...c.dev].map((p) => p.y));
  const hi = all.length ? Math.max(...all) : 1;
  const lo = all.length ? Math.min(...all) : 0;
  box.yMax = hi + (hi - lo) * 0.08 + 0.01;
  box.yMin = Math.max(0, lo - (hi - lo) * 0.08);
  const reveal = live ? 1 : ease(span(t, 0.05, 0.85));
  const shown = (pts: Pt[]) => pts.filter((p) => p.x <= reveal * box.xMax + 1e-9);
  const yTicks = [0, 1, 2, 3].map((i) => lerp(box.yMin, box.yMax, i / 3));
  return (
    <svg viewBox="0 0 800 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <text x={24} y={22} fontSize={13} fontWeight={600} fill={live ? C.accent : C.ink}>
        {status}
      </text>
      <g transform="translate(70 40)">
        {yTicks.map((v) => {
          const y = 6 + (1 - (v - box.yMin) / (box.yMax - box.yMin || 1)) * (box.h - 12);
          return (
            <g key={v}>
              <line x1={0} x2={box.w} y1={y} y2={y} stroke={C.grid} />
              <text x={-8} y={y + 4} textAnchor="end" fontSize={11} fill={C.muted}>
                {num(v, 1)}
              </text>
            </g>
          );
        })}
        <line x1={0} x2={box.w} y1={box.h} y2={box.h} stroke={C.hair} />
        <text x={box.w} y={box.h + 16} textAnchor="end" fontSize={11} fill={C.muted}>
          {`training step (of ${total})`}
        </text>
        {curves.map((c) => {
          const tr = shown(c.train);
          const dv = shown(c.dev);
          return (
            <g key={c.name}>
              {tr.length > 1 ? (
                <polyline
                  points={linePoints(tr, box)}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  opacity={0.55}
                />
              ) : null}
              {dv.length > 1 ? (
                <polyline
                  points={linePoints(dv, box)}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={3}
                />
              ) : null}
              {dv.map((p) => {
                const [px, py] = linePoints([p], box).split(",").map(Number);
                return <circle key={p.x} cx={px} cy={py} r={4.5} fill={c.color} />;
              })}
            </g>
          );
        })}
      </g>
      <g transform="translate(70 306)">
        {curves.map((c, i) => (
          <g key={c.name} transform={`translate(${i * 250} 0)`}>
            <line x1={0} x2={26} y1={4} y2={4} stroke={c.color} strokeWidth={3} />
            <text x={34} y={8} fontSize={12} fill={C.ink}>
              {`${c.label}: dev loss`}
            </text>
          </g>
        ))}
        <text x={0} y={30} fontSize={11} fill={C.muted}>
          Dashed lines are the training loss: it averages over different words in each variant, so
          do not compare them.
        </text>
      </g>
    </svg>
  );
}

interface Metric {
  label: string;
  values: Array<number | null>;
  format: (v: number | null) => string;
  max: number;
}

function SceneNumbers({ t, labels, metrics }: { t: number; labels: string[]; metrics: Metric[] }) {
  const grow = ease(span(t, 0.05, 0.7));
  return (
    <svg viewBox="0 0 800 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {metrics.map((m, row) => {
        const y = 30 + row * 108;
        return (
          <g key={m.label} transform={`translate(24 ${y})`}>
            <text x={0} y={0} fontSize={13} fontWeight={600} fill={C.ink}>
              {m.label}
            </text>
            {m.values.map((v, i) => {
              const w = v === null ? 0 : (Math.max(0, v) / m.max) * 480 * grow;
              return (
                <g key={labels[i]} transform={`translate(0 ${10 + i * 34})`}>
                  <rect
                    x={0}
                    y={0}
                    width={Math.max(2, w)}
                    height={22}
                    fill={SERIES[i]}
                    fillOpacity={v === null ? 0.2 : 0.85}
                  />
                  <text x={Math.max(2, w) + 8} y={16} fontSize={12} fill={C.ink}>
                    {`${m.format(v)}  ${labels[i]}`}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function Animation({ step, lab, live }: StepAnimProps) {
  void step;
  const results = lab?.results;
  const answerOnly = pick(results, ANSWER_ONLY, 0);
  const whole = pick(results, WHOLE_TEXT, 1);
  const hasLines = [answerOnly, whole].some((r) => r && r.lines.length > 0);
  const sa = answerOnly?.summary ?? null;
  const sw = whole?.summary ?? null;
  const example = !hasLines && !sa && !sw;
  const labels = [answerOnly?.label ?? "Answer tokens only", whole?.label ?? "Question and answer"];

  let curves: CurveSet[];
  let total: number;
  if (example) {
    const a = exampleCurves(false);
    const w = exampleCurves(true);
    total = a.total;
    curves = [
      { name: ANSWER_ONLY, label: labels[0], color: SERIES[0], train: a.train, dev: a.dev },
      { name: WHOLE_TEXT, label: labels[1], color: SERIES[1], train: w.train, dev: w.dev },
    ];
  } else {
    const rs = [answerOnly, whole];
    curves = rs.map((r, i) => {
      const s = r ? lossSeries(r) : { train: [], dev: [] };
      return { name: r?.name ?? `v${i}`, label: labels[i], color: SERIES[i], ...s };
    });
    const totals = rs.flatMap((r) => (r ? r.lines.map((l) => l.total_steps) : []));
    total = Math.max(1, ...totals, ...[sa?.steps ?? 0, sw?.steps ?? 0]);
  }

  const lv = labLive(lab as LabLesson | null);
  const runningLabel = lv.variant
    ? (results?.find((r) => r.name === lv.variant)?.label ?? lv.variant)
    : null;
  const isLive = live && lv.variant !== null;
  const liveText = isLive
    ? `Training now: ${runningLabel}, step ${lv.step} of ${lv.total}${lv.loss !== null ? `, loss ${num(lv.loss, 2)}` : ""}`
    : live
      ? "Lesson 8 is starting: the first variant is loading"
      : "Both runs finished: dev loss (solid) is the fair comparison";

  const dev = [sa?.dev_loss_after ?? null, sw?.dev_loss_after ?? null];
  const acc = [sa?.accuracy_after ?? null, sw?.accuracy_after ?? null];
  const fmt = [sa?.format_rate_after ?? null, sw?.format_rate_after ?? null];
  const exampleNums = { dev: [1.52, 1.58], acc: [0.03, 0.03], fmt: [0.88, 0.86] };
  const metrics: Metric[] = example
    ? [
        {
          label: "Dev loss on answer words (lower is better)",
          values: exampleNums.dev,
          format: (v) => num(v, 2),
          max: 2,
        },
        {
          label: "Accuracy after training",
          values: exampleNums.acc,
          format: (v) => pct(v, 1),
          max: 0.1,
        },
        {
          label: "Format rate after training",
          values: exampleNums.fmt,
          format: (v) => pct(v),
          max: 1,
        },
      ]
    : [
        {
          label: "Dev loss on answer words (lower is better)",
          values: dev,
          format: (v) => (v === null ? "not finished yet" : num(v, 2)),
          max: Math.max(0.01, ...dev.filter((v): v is number => v !== null)) * 1.1,
        },
        {
          label: "Accuracy after training",
          values: acc,
          format: (v) => (v === null ? "not finished yet" : pct(v, 1)),
          max: Math.max(0.05, ...acc.filter((v): v is number => v !== null)) * 1.2,
        },
        {
          label: "Format rate after training",
          values: fmt,
          format: (v) => (v === null ? "not finished yet" : pct(v)),
          max: 1,
        },
      ];

  const facts = example ? (
    <p>
      Example: with answer-only loss 7 of 18 words count; with the whole text all 18 do. Run lesson
      8 to see the dev loss, accuracy and format rate of both variants.
    </p>
  ) : (
    <ul className="list-disc pl-5">
      {isLive ? <li>{liveText}.</li> : null}
      {[sa, sw].map((s, i) => (
        <li key={labels[i]}>
          {s
            ? `${labels[i]}: dev loss after ${num(s.dev_loss_after, 2)}, accuracy ${pct(s.accuracy_after, 1)}, format rate ${pct(s.format_rate_after)}.`
            : `${labels[i]}: not finished yet.`}
        </li>
      ))}
    </ul>
  );

  return (
    <AnimStage
      stepId="c14"
      title="What the loss counts"
      live={live}
      liveScene={2}
      example={example}
      facts={facts}
      scenes={[
        {
          title: "The big picture",
          caption:
            "The same worked example, graded two ways. In orange: the words the grader marks. With answer-only loss the question is skipped; with the whole text every word counts.",
        },
        {
          title: "Under the hood",
          caption:
            "The masking up close: question words get the label -100 and are ignored, each answer word has its own loss bar, and the loss is the average of those bars only.",
          ms: 7000,
        },
        {
          title: live ? "Live training" : "The curves",
          caption: live
            ? `${liveText}. The curves grow as the run writes them.`
            : example
              ? "Example curves of the two variants. The solid dev loss counts the same answer words in both, so it is the comparison; dashed training losses are not comparable."
              : "The real curves of both variants. The solid dev loss counts the same answer words in both, so it is the comparison; dashed training losses are not comparable.",
          ms: 7000,
        },
        {
          title: "Your numbers",
          caption: example
            ? "Example results after training: dev loss, accuracy and format rate of both variants."
            : "What each variant reached: dev loss on the answer words (lower is better), accuracy and format rate.",
        },
      ]}
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <SceneBigPicture t={t} />
        ) : scene === 1 ? (
          <SceneMasking t={t} />
        ) : scene === 2 ? (
          <SceneCurves
            t={t}
            curves={curves}
            total={total}
            live={isLive ? lv.variant : null}
            status={liveText}
          />
        ) : (
          <SceneNumbers t={t} labels={labels} metrics={metrics} />
        )
      }
    </AnimStage>
  );
}

/** Option 0: lower; 1: about the same or a little worse; 2: much worse. */
function guessReveal(results: LabVariantResult[], options: string[]) {
  if (!allEnded(results) || options.length < 3) return null;
  const a = pick(results, ANSWER_ONLY, 0)?.summary;
  const w = pick(results, WHOLE_TEXT, 1)?.summary;
  const da = a?.dev_loss_after ?? null;
  const dw = w?.dev_loss_after ?? null;
  let index = 1;
  if (da !== null && dw !== null && da > 0) {
    const rel = (dw - da) / da;
    index = rel < -0.03 ? 0 : rel > 0.25 ? 2 : 1;
  }
  const numbers =
    da !== null && dw !== null
      ? `Answer-only ended at a dev loss of ${num(da, 2)} and question-and-answer at ${num(dw, 2)}; accuracy was ${pct(a?.accuracy_after, 1)} and ${pct(w?.accuracy_after, 1)}. `
      : "";
  const verdict =
    index === 0
      ? "Here counting the question words came out lower, which is within what a short run can show; the extra words did not hurt."
      : index === 2
        ? "Counting the question words made the answer dev loss much worse here, because a large share of every update went to words the model never has to write."
        : "Counting the question words gave about the same dev loss or a little worse, because part of every update went to predicting the question.";
  return {
    right: options[index],
    why: `${numbers}${verdict} The dev loss counts the answer words only for both variants, so it is the fair number; the training losses average over different words.`,
  };
}

const stepModule: StepModule = { Animation, guessReveal };
export default stepModule;
