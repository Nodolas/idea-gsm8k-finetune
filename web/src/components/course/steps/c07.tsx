/** Step c07's "See it" animation: what a small fine-tune changes (AC12.5.14-AC12.5.16). */
import {
  AnimStage,
  C,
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
import type { GuessReveal, StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabSample, LabSummary, LabVariantResult } from "@/lib/api";

const EXAMPLE: LabSummary = {
  v: 1,
  lesson: "l01",
  variant: "baseline",
  label: "Baseline",
  config: {},
  trainable_params: 0,
  total_params: 0,
  steps: 100,
  seconds: 0,
  seconds_per_step: 0,
  tokenize_seconds: 0,
  retokenize_seconds_per_step: null,
  padding_fraction: 0,
  peak_memory_mb: 0,
  train_loss_first: 2.9,
  train_loss_last: 1.4,
  dev_loss_before: 2.8,
  dev_loss_after: 1.5,
  dev_loss_best: 1.5,
  dev_loss_best_step: 100,
  accuracy_before: 0,
  accuracy_after: 0.02,
  format_rate_before: 0.02,
  format_rate_after: 0.9,
  samples: [],
};
const EXAMPLE_SAMPLE: LabSample = {
  question: "Tom has 3 apples and buys 2 more. How many?",
  gold: "5",
  before: "Tom Tom has apples apples and",
  after: "3 + 2 = 5\n#### 5",
};

function oneLine(text: string, max = 34): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

function Bar({
  x,
  base,
  h,
  value,
  color,
  label,
  t,
}: {
  x: number;
  base: number;
  h: number;
  value: number;
  color: string;
  label: string;
  t: number;
}) {
  const bh = Math.max(2, h * value * t);
  return (
    <g>
      <rect x={x} y={base - bh} width={70} height={bh} fill={color} rx={2} />
      <text x={x + 35} y={base - bh - 6} textAnchor="middle" fontSize={13} fill={C.ink}>
        {pct(value, 1)}
      </text>
      <text x={x + 35} y={base + 16} textAnchor="middle" fontSize={12} fill={C.muted}>
        {label}
      </text>
    </g>
  );
}

function Animation({ lab, live }: StepAnimProps) {
  const first = lab?.results[0];
  const summary = first?.summary ?? null;
  const progress = labLive(lab);
  const example = !summary && !(live && progress.step > 0);
  const s = summary ?? EXAMPLE;
  const sample = s.samples[0] ?? EXAMPLE_SAMPLE;
  const series = first ? lossSeries(first) : { train: [], dev: [] };
  const total = progress.total || s.steps || 100;

  // Dev-loss points: the run's own, else before/after from the summary, else the example curve.
  let dev = series.dev;
  if (dev.length < 2) {
    const before = s.dev_loss_before ?? EXAMPLE.dev_loss_before ?? 2.8;
    const after = s.dev_loss_after ?? EXAMPLE.dev_loss_after ?? 1.5;
    dev =
      summary || !live
        ? [
            { x: 0, y: before },
            { x: total * 0.3, y: lerp(before, after, 0.7) },
            { x: total * 0.6, y: lerp(before, after, 0.92) },
            { x: total, y: after },
          ]
        : dev;
    if (dev.length < 2 && dev.length === 1) dev = [dev[0], dev[0]];
  }
  const train = series.train;
  const lossBefore = s.dev_loss_before ?? EXAMPLE.dev_loss_before ?? 2.8;
  const lossAfter = s.dev_loss_after ?? EXAMPLE.dev_loss_after ?? 1.5;
  const fb = s.format_rate_before;
  const fa = s.format_rate_after;
  const ab = s.accuracy_before;
  const aa = s.accuracy_after;

  const ys = [...dev, ...train].map((p) => p.y);
  const yMax = Math.max(...ys, lossBefore, 1) * 1.05;
  const yMin = Math.max(0, Math.min(...ys, lossAfter) * 0.9);

  const where = live
    ? `Training ${progress.variant ?? "the lesson"}: step ${progress.step} of ${progress.total || total}${
        progress.loss !== null ? `, loss ${num(progress.loss)}` : ""
      }.`
    : null;

  return (
    <AnimStage
      stepId="c07"
      title="What a small fine-tune changes"
      live={live}
      liveScene={2}
      example={example}
      scenes={[
        {
          title: "The big picture",
          caption:
            "A model that rambles is shown a stack of worked answers. Afterwards it writes neat lines that end in the orange #### number.",
        },
        {
          title: "Under the hood",
          caption:
            "One training step: a batch of examples goes in, the loss measures the surprise, and the weights get a small nudge. The loss counter falls.",
        },
        {
          title: "The dev loss falls",
          caption: live
            ? "The dev loss on problems the model never trains on, drawn as the run reports it."
            : "The dev loss on problems the model never trains on, from the first step to the last.",
        },
        {
          title: "Your numbers",
          caption:
            "The format rate jumps (orange) while the accuracy hardly moves: the fine-tune taught the shape of an answer first.",
        },
      ]}
      facts={
        <ul className="list-disc pl-5">
          {where ? <li>{where}</li> : null}
          <li>
            Dev loss {num(lossBefore)} before, {num(lossAfter)} after.
          </li>
          <li>
            Format rate (answers ending in #### number): {pct(fb)} before, {pct(fa)} after.
          </li>
          <li>
            Accuracy: {pct(ab, 1)} before, {pct(aa, 1)} after.
          </li>
        </ul>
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
          {scene === 0 ? (
            <g>
              <text x={20} y={30} fontSize={14} fill={C.muted}>
                Before
              </text>
              <rect x={20} y={40} width={200} height={170} rx={4} fill="none" stroke={C.hair} />
              {[0, 1, 2, 3, 4].map((i) => (
                <rect
                  key={i}
                  x={32 + (i % 2) * 14}
                  y={56 + i * 28}
                  width={90 + ((i * 37) % 70)}
                  height={8}
                  rx={2}
                  fill={C.muted}
                  opacity={0.6}
                />
              ))}
              <text x={32} y={236} fontSize={12} fill={C.muted}>
                {oneLine(sample.before)}
              </text>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const p = (((t * 1.2 - i * 0.12) % 1) + 1) % 1;
                const x = lerp(240, 470, p);
                return (
                  <g key={i} opacity={span(t, 0.05, 0.2) * (1 - span(t, 0.8, 1))}>
                    <rect
                      x={x}
                      y={90 + (i % 3) * 18}
                      width={34}
                      height={20}
                      rx={3}
                      fill={C.panel}
                      stroke={C.hair}
                    />
                    <text
                      x={x + 17}
                      y={104 + (i % 3) * 18}
                      textAnchor="middle"
                      fontSize={11}
                      fill={C.muted}
                    >
                      Q+A
                    </text>
                  </g>
                );
              })}
              <text x={355} y={200} textAnchor="middle" fontSize={13} fill={C.ink}>
                worked examples
              </text>
              <text x={500} y={30} fontSize={14} fill={C.accent}>
                After the fine-tune
              </text>
              <rect
                x={500}
                y={40}
                width={200}
                height={170}
                rx={4}
                fill="none"
                stroke={C.accent}
                opacity={ease(span(t, 0.5, 0.7))}
              />
              {[0, 1, 2].map((i) => (
                <rect
                  key={i}
                  x={512}
                  y={58 + i * 28}
                  width={110 - i * 15}
                  height={8}
                  rx={2}
                  fill={C.muted}
                  opacity={ease(span(t, 0.55 + i * 0.07, 0.7 + i * 0.07))}
                />
              ))}
              <text
                x={512}
                y={160}
                fontSize={18}
                fontWeight={700}
                fill={C.accent}
                opacity={ease(span(t, 0.8, 0.95))}
              >
                #### {sample.gold || "5"}
              </text>
              <text x={512} y={236} fontSize={12} fill={C.muted} opacity={ease(span(t, 0.6, 0.8))}>
                {oneLine(sample.after.split("\n").pop() ?? sample.after)}
              </text>
            </g>
          ) : null}
          {scene === 1 ? (
            <g>
              {["Batch of examples", "Model", "Loss", "Nudge weights"].map((label, i) => {
                const hot = Math.floor(t * 4) % 4 === i;
                return (
                  <g key={label}>
                    <rect
                      x={20 + i * 175}
                      y={60}
                      width={140}
                      height={70}
                      rx={4}
                      fill={C.panel}
                      stroke={hot ? C.accent : C.hair}
                      strokeWidth={hot ? 2 : 1}
                    />
                    <text
                      x={90 + i * 175}
                      y={100}
                      textAnchor="middle"
                      fontSize={13}
                      fill={hot ? C.accent : C.ink}
                    >
                      {label}
                    </text>
                    {i < 3 ? (
                      <text x={168 + i * 175} y={100} fontSize={18} fill={C.muted}>
                        →
                      </text>
                    ) : null}
                  </g>
                );
              })}
              <text x={20} y={190} fontSize={14} fill={C.muted}>
                Loss counter
              </text>
              <text x={20} y={250} fontSize={52} fontWeight={700} fill={C.accent}>
                {num(lerp(lossBefore, lossAfter, ease(t)))}
              </text>
              <text x={20} y={285} fontSize={13} fill={C.muted}>
                step {Math.round(lerp(0, total, ease(t)))} of {total}
              </text>
              <rect x={300} y={215} width={380} height={12} rx={6} fill="none" stroke={C.hair} />
              <rect x={300} y={215} width={380 * ease(t)} height={12} rx={6} fill={C.accent} />
            </g>
          ) : null}
          {scene === 2 ? (
            <g>
              <line x1={50} y1={20} x2={50} y2={300} stroke={C.hair} />
              <line x1={50} y1={300} x2={700} y2={300} stroke={C.hair} />
              <text x={54} y={16} fontSize={12} fill={C.muted}>
                dev loss
              </text>
              <text x={700} y={326} textAnchor="end" fontSize={12} fill={C.muted}>
                step (of {total})
              </text>
              <text x={44} y={36} textAnchor="end" fontSize={11} fill={C.muted}>
                {num(yMax, 1)}
              </text>
              <text x={44} y={300} textAnchor="end" fontSize={11} fill={C.muted}>
                {num(yMin, 1)}
              </text>
              {train.length > 1 ? (
                <polyline
                  fill="none"
                  stroke={C.muted}
                  strokeWidth={1.5}
                  opacity={0.6}
                  points={linePoints(train, { w: 650, h: 280, xMax: total, yMin, yMax, pad: 4 })
                    .split(" ")
                    .map((p) => {
                      const [x, y] = p.split(",").map(Number);
                      return `${x + 50},${y + 20}`;
                    })
                    .join(" ")}
                />
              ) : null}
              {dev.length > 0
                ? (() => {
                    const shown = live ? dev : dev.filter((p) => p.x <= total * ease(t) + 1e-6);
                    const pts = (shown.length ? shown : dev.slice(0, 1)).map((p) => {
                      const [x, y] = linePoints([p], {
                        w: 650,
                        h: 280,
                        xMax: total,
                        yMin,
                        yMax,
                        pad: 4,
                      })
                        .split(",")
                        .map(Number);
                      return { x: x + 50, y: y + 20 };
                    });
                    const last = pts[pts.length - 1];
                    return (
                      <g>
                        <polyline
                          fill="none"
                          stroke={C.accent}
                          strokeWidth={3}
                          points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
                        />
                        <circle cx={last.x} cy={last.y} r={5} fill={C.accent} />
                        <text
                          x={Math.min(last.x + 8, 560)}
                          y={Math.max(last.y - 10, 30)}
                          fontSize={13}
                          fill={C.accent}
                        >
                          dev loss {num(shown.length ? shown[shown.length - 1].y : dev[0].y)}
                        </text>
                      </g>
                    );
                  })()
                : null}
              {train.length > 1 ? (
                <text x={600} y={50} fontSize={12} fill={C.muted}>
                  grey: training loss
                </text>
              ) : null}
            </g>
          ) : null}
          {scene === 3 ? (
            <g>
              <text x={20} y={26} fontSize={14} fill={C.accent}>
                Format rate: answers ending in #### number
              </text>
              <Bar
                x={40}
                base={250}
                h={200}
                value={fb}
                color={C.muted}
                label="before"
                t={ease(span(t, 0, 0.4))}
              />
              <Bar
                x={140}
                base={250}
                h={200}
                value={fa}
                color={C.accent}
                label="after"
                t={ease(span(t, 0.3, 0.8))}
              />
              <text x={400} y={26} fontSize={14} fill={C.muted}>
                Accuracy: answers that are right
              </text>
              <Bar
                x={420}
                base={250}
                h={200}
                value={ab}
                color={C.muted}
                label="before"
                t={ease(span(t, 0, 0.4))}
              />
              <Bar
                x={520}
                base={250}
                h={200}
                value={aa}
                color={C.muted}
                label="after"
                t={ease(span(t, 0.3, 0.8))}
              />
              <text x={20} y={290} fontSize={12} fill={C.muted}>
                {`Sample: "${oneLine(sample.question, 40)}" before: ${oneLine(sample.before, 22)}`}
              </text>
              <text x={20} y={312} fontSize={12} fill={C.ink}>
                {`after: ${oneLine(sample.after, 60)}`}
              </text>
            </g>
          ) : null}
        </svg>
      )}
    </AnimStage>
  );
}

function guessReveal(results: LabVariantResult[], options: string[]): GuessReveal | null {
  if (!allEnded(results) || options.length < 3) return null;
  const s = results[0].summary as LabSummary;
  const formatGain = s.format_rate_after - s.format_rate_before;
  const accGain = s.accuracy_after - s.accuracy_before;
  const nums =
    `The format rate went from ${pct(s.format_rate_before)} to ${pct(s.format_rate_after)}, ` +
    `the accuracy from ${pct(s.accuracy_before, 1)} to ${pct(s.accuracy_after, 1)}, ` +
    `and the dev loss from ${num(s.dev_loss_before)} to ${num(s.dev_loss_after)}.`;
  let right = options[1];
  let why =
    `${nums} The ending "#### number" is the same in every example, so it is the first thing the model copies. ` +
    "Calculating is not learned from a few hundred examples by a 31 million weight model.";
  if (accGain >= 0.3 && accGain >= formatGain * 0.5) {
    right = options[0];
    why = `${nums} Here the accuracy itself rose a lot, so most answers are now right.`;
  } else if (
    formatGain < 0.05 &&
    accGain < 0.05 &&
    (s.dev_loss_before ?? 0) - (s.dev_loss_after ?? 0) < 0.05
  ) {
    right = options[2];
    why = `${nums} Nothing moved: the format rate, the accuracy and the dev loss stayed about the same.`;
  }
  return { right, why };
}

const stepModule: StepModule = { Animation, guessReveal };
export default stepModule;
