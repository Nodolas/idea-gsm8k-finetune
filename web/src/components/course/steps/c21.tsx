/** c21 "Supervised fine-tune": its "See it" animation (AC12.5.14, AC12.5.15). */
import {
  AnimStage,
  C,
  EXAMPLE_NOTE,
  ease,
  lerp,
  num,
  pct,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";

/** The base model's dev accuracy in the project's reference runs (results.md). */
const BASE = 0.597;

const SOLUTION = ["Tom has 3 apples", "and buys 4 more.", "3 + 4 = 7", "#### 7"];

/** Teacher forcing on the answer "3 + 4 = 7": the model's chance for each candidate next token. */
const TOKENS: Array<{ truth: string; cands: Array<[string, number]> }> = [
  {
    truth: "3",
    cands: [
      ["3", 0.55],
      ["4", 0.2],
      ["2", 0.15],
      ["7", 0.1],
    ],
  },
  {
    truth: "+",
    cands: [
      ["+", 0.7],
      ["-", 0.15],
      ["x", 0.1],
      ["=", 0.05],
    ],
  },
  {
    truth: "4",
    cands: [
      ["4", 0.5],
      ["3", 0.25],
      ["2", 0.15],
      ["5", 0.1],
    ],
  },
  {
    truth: "=",
    cands: [
      ["=", 0.85],
      ["+", 0.08],
      ["-", 0.04],
      ["x", 0.03],
    ],
  },
  {
    truth: "7",
    cands: [
      ["7", 0.6],
      ["6", 0.2],
      ["8", 0.12],
      ["12", 0.08],
    ],
  },
];

const lossOf = (k: number) => -Math.log(TOKENS[k].cands[0][1]);

function verdict(low: number, high: number): string {
  if (BASE >= low && BASE <= high)
    return "The base model's 59.7 % lies inside the interval: this difference is noise, not a finding.";
  return BASE < low
    ? "The whole interval lies above 59.7 %: the fine-tune helped on these problems."
    : "The whole interval lies below 59.7 %: the fine-tune hurt on these problems.";
}

function Animation({ step, live, status }: StepAnimProps) {
  const run = step.runs[0];
  const done =
    run !== undefined &&
    run.state === "finished" &&
    run.accuracy !== null &&
    run.interval_low !== null &&
    run.interval_high !== null;
  const acc = done ? run.accuracy! : 0.55;
  const low = done ? run.interval_low! : 0.45;
  const high = done ? run.interval_high! : 0.65;
  const minutes = done ? run.minutes : null;
  const example = !done;

  const mine = status?.run_id?.includes("course-c21") ?? false;
  const evaluation = mine ? (status?.evaluation ?? null) : null;
  const stage = run?.state === "queued" ? 0 : evaluation ? 2 : 1;
  const liveText =
    stage === 0
      ? "The run is queued: waiting for the GPU."
      : evaluation
        ? `Scoring: ${evaluation.scored} of ${evaluation.total} ${evaluation.split} problems done.`
        : "Training the adapter on 400 problems, then it scores 100 dev problems.";

  // Accuracy axis 30 % .. 90 % mapped to x 70 .. 690.
  const ax = (v: number) => 70 + ((Math.min(0.9, Math.max(0.3, v)) - 0.3) / 0.6) * 620;

  return (
    <AnimStage
      stepId="c21"
      title="Supervised fine-tuning: copy the worked solution, one word at a time"
      live={live}
      liveScene={4}
      example={example}
      facts={
        <>
          {done ? (
            <p>
              {`Your run: ${pct(acc, 1)} on 100 dev problems (interval ${pct(low, 1)} to ${pct(high, 1)})` +
                (minutes !== null ? `, ${num(minutes, 1)} minutes.` : ".")}{" "}
            </p>
          ) : (
            <p>{`${EXAMPLE_NOTE}: ${pct(acc, 0)} (interval ${pct(low, 0)} to ${pct(high, 0)}).`}</p>
          )}
          <p>
            Reference: the base model scored 59.7 % on dev, and a fine-tune on all training problems
            scored 55.2 %.
          </p>
        </>
      }
      scenes={[
        {
          title: "The big picture",
          caption:
            "A teacher shows a worked solution line by line. The student writes its own version and is corrected at every word.",
        },
        {
          title: "Teacher forcing",
          caption:
            "The true previous words go in; the model gives a chance to each possible next word. Only the answer words count: the loss is the surprise at the true word (orange).",
          ms: 9000,
        },
        {
          title: "The training loop",
          caption:
            "Batches of problems flow through the frozen model, the loss falls, and only the small LoRA adapter (orange) is nudged.",
        },
        {
          title: "Your numbers",
          caption: done
            ? "Your accuracy and its interval next to the base model's 59.7 %: is the gap bigger than the noise?"
            : "Example numbers: run the step to see your accuracy next to the base model's 59.7 %.",
        },
        {
          title: "Right now",
          caption:
            "What the run is doing at this moment: queue, training, then scoring the dev problems.",
        },
      ]}
    >
      {({ scene, t }) => (
        <svg viewBox="0 0 720 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {scene === 0 && (
            <g fontSize="14">
              <text x="40" y="36" fill={C.muted} fontSize="13">
                Teacher: the worked solution
              </text>
              <text x="400" y="36" fill={C.accent} fontSize="13" fontWeight="600">
                Student: learns to write it
              </text>
              {SOLUTION.map((line, i) => {
                const a = span(t, i * 0.2, i * 0.2 + 0.12);
                const b = span(t, i * 0.2 + 0.1, i * 0.2 + 0.22);
                const y = 90 + i * 60;
                return (
                  <g key={line}>
                    <rect
                      x="40"
                      y={y - 24}
                      width="270"
                      height="40"
                      rx="4"
                      fill="none"
                      stroke={C.hair}
                      opacity={a}
                    />
                    <text x="54" y={y} fill={C.ink} opacity={a}>
                      {line}
                    </text>
                    <path
                      d={`M318 ${y - 4} L388 ${y - 4}`}
                      stroke={C.accent}
                      strokeWidth="2"
                      opacity={b}
                    />
                    <rect
                      x="400"
                      y={y - 24}
                      width="270"
                      height="40"
                      rx="4"
                      fill="none"
                      stroke={C.accent}
                      opacity={b}
                    />
                    <text x="414" y={y} fill={C.ink} opacity={b}>
                      {line}
                    </text>
                    <text x="640" y={y} fill={C.accent} opacity={b} fontSize="16">
                      ✓
                    </text>
                  </g>
                );
              })}
              <text x="40" y="340" fill={C.muted} fontSize="12">
                It imitates the text; it is never told whether the answer is right.
              </text>
            </g>
          )}
          {scene === 1 &&
            (() => {
              const k = Math.min(TOKENS.length - 1, Math.floor(ease(t) * TOKENS.length));
              const cands = TOKENS[k].cands;
              let total = 0;
              for (let i = 0; i <= k; i++) total += lossOf(i);
              return (
                <g fontSize="13">
                  <text x="30" y="26" fill={C.muted}>
                    Prompt (no loss): Tom has 3 apples and buys 4 more. How many?
                  </text>
                  <text x="30" y="62" fill={C.muted}>
                    Answer:
                  </text>
                  {TOKENS.map((tok, i) => (
                    <g key={i}>
                      <rect
                        x={100 + i * 62}
                        y="42"
                        width="52"
                        height="28"
                        rx="4"
                        fill="none"
                        stroke={i === k ? C.accent : C.hair}
                        strokeWidth={i === k ? 2 : 1}
                      />
                      <text
                        x={126 + i * 62}
                        y="61"
                        textAnchor="middle"
                        fill={i <= k ? C.ink : C.muted}
                      >
                        {tok.truth}
                      </text>
                      {i <= k && (
                        <text
                          x={126 + i * 62}
                          y="92"
                          textAnchor="middle"
                          fill={C.accent}
                          fontSize="12"
                        >
                          {lossOf(i).toFixed(2)}
                        </text>
                      )}
                    </g>
                  ))}
                  <text x="30" y="92" fill={C.muted} fontSize="12">
                    loss
                  </text>
                  <text x="30" y="132" fill={C.ink}>
                    {`Model sees everything before word ${k + 1}; chance of each next word:`}
                  </text>
                  {cands.map(([word, p], i) => (
                    <g key={word + i}>
                      <text x="40" y={170 + i * 36} fill={C.ink}>
                        {word}
                      </text>
                      <rect
                        x="80"
                        y={156 + i * 36}
                        width="400"
                        height="18"
                        fill="none"
                        stroke={C.hair}
                      />
                      <rect
                        x="80"
                        y={156 + i * 36}
                        width={400 * p * span(t * TOKENS.length - k, 0, 0.5)}
                        height="18"
                        fill={i === 0 ? C.accent : C.muted}
                        opacity={i === 0 ? 1 : 0.5}
                      />
                      <text x="490" y={170 + i * 36} fill={i === 0 ? C.accent : C.muted}>
                        {`${Math.round(p * 100)} %${i === 0 ? "  (the true word)" : ""}`}
                      </text>
                    </g>
                  ))}
                  <text x="30" y="330" fill={C.accent} fontWeight="600">
                    {`Loss so far = sum over answer words = ${total.toFixed(2)}`}
                  </text>
                </g>
              );
            })()}
          {scene === 2 && (
            <g fontSize="13">
              <rect x="250" y="60" width="150" height="130" rx="6" fill="none" stroke={C.hair} />
              <text x="325" y="105" textAnchor="middle" fill={C.muted}>
                Qwen3-0.6B
              </text>
              <text x="325" y="125" textAnchor="middle" fill={C.muted}>
                (frozen)
              </text>
              <rect
                x="275"
                y="140"
                width="100"
                height="36"
                rx="4"
                fill="none"
                stroke={C.accent}
                strokeWidth={2 + Math.sin(t * Math.PI * 8) * 1}
              />
              <text x="325" y="163" textAnchor="middle" fill={C.accent} fontWeight="600">
                LoRA adapter
              </text>
              {[0, 1, 2, 3].map((i) => {
                const p = (t * 4 + i * 0.25) % 1;
                return (
                  <g key={i} opacity={p < 0.9 ? 1 : 0}>
                    <rect
                      x={lerp(20, 235, p)}
                      y="105"
                      width="44"
                      height="30"
                      rx="4"
                      fill="none"
                      stroke={C.muted}
                    />
                    <text
                      x={lerp(20, 235, p) + 22}
                      y="125"
                      textAnchor="middle"
                      fill={C.muted}
                      fontSize="12"
                    >
                      batch
                    </text>
                  </g>
                );
              })}
              <text x="30" y="40" fill={C.muted}>
                400 problems, one epoch
              </text>
              <line x1="450" y1="300" x2="700" y2="300" stroke={C.hair} />
              <line x1="450" y1="60" x2="450" y2="300" stroke={C.hair} />
              <text x="450" y="50" fill={C.muted} fontSize="12">
                loss (illustrative curve)
              </text>
              <polyline
                fill="none"
                stroke={C.accent}
                strokeWidth="2.5"
                points={Array.from({ length: 41 }, (_, i) => i / 40)
                  .filter((x) => x <= t)
                  .map((x) => `${450 + x * 250},${300 - (0.6 + 2 * Math.exp(-3.2 * x)) * 80}`)
                  .join(" ")}
              />
              <text x="575" y="324" textAnchor="middle" fill={C.muted} fontSize="12">
                training steps
              </text>
              <text x="30" y="300" fill={C.ink}>
                Only the adapter changes.
              </text>
            </g>
          )}
          {scene === 3 && (
            <g fontSize="13">
              <line x1="70" y1="230" x2="690" y2="230" stroke={C.hair} />
              {[0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((v) => (
                <g key={v}>
                  <line x1={ax(v)} y1="226" x2={ax(v)} y2="234" stroke={C.hair} />
                  <text x={ax(v)} y="252" textAnchor="middle" fill={C.muted} fontSize="12">
                    {`${Math.round(v * 100)}%`}
                  </text>
                </g>
              ))}
              <line
                x1={ax(BASE)}
                y1="60"
                x2={ax(BASE)}
                y2="230"
                stroke={C.muted}
                strokeDasharray="5 4"
                strokeWidth="2"
              />
              <text x={ax(BASE)} y="50" textAnchor="middle" fill={C.muted}>
                Base model 59.7 %
              </text>
              <g opacity={ease(span(t, 0, 0.5))}>
                <line
                  x1={ax(low)}
                  y1="150"
                  x2={lerp(ax(low), ax(low), 1) + (ax(high) - ax(low)) * ease(span(t, 0.1, 0.6))}
                  y2="150"
                  stroke={C.accent}
                  strokeWidth="8"
                  opacity="0.45"
                />
                <circle cx={ax(acc)} cy="150" r="9" fill={C.accent} />
                <text x={ax(acc)} y="120" textAnchor="middle" fill={C.accent} fontWeight="600">
                  {`SFT ${pct(acc, 1)}`}
                </text>
                <text x={ax(acc)} y="188" textAnchor="middle" fill={C.ink} fontSize="12">
                  {`interval ${pct(low, 1)} to ${pct(high, 1)}`}
                </text>
              </g>
              <text x="70" y="300" fill={C.ink} opacity={ease(span(t, 0.6, 0.9))}>
                {verdict(low, high)}
              </text>
              <text x="70" y="326" fill={C.muted} fontSize="12">
                {done ? "From your run." : EXAMPLE_NOTE + "."}
              </text>
            </g>
          )}
          {scene === 4 && (
            <g fontSize="13">
              {["Queue", "Train adapter", "Score 100 dev"].map((label, i) => (
                <g key={label}>
                  <rect
                    x={40 + i * 220}
                    y="60"
                    width="180"
                    height="60"
                    rx="6"
                    fill="none"
                    stroke={i === stage ? C.accent : C.hair}
                    strokeWidth={i === stage ? 3 : 1}
                  />
                  <text
                    x={130 + i * 220}
                    y="96"
                    textAnchor="middle"
                    fill={i === stage ? C.accent : C.muted}
                    fontWeight={i === stage ? 600 : 400}
                  >
                    {label}
                  </text>
                </g>
              ))}
              <text x="40" y="170" fill={C.ink}>
                {liveText}
              </text>
              {evaluation && (
                <g>
                  <rect x="40" y="200" width="600" height="18" fill="none" stroke={C.hair} />
                  <rect
                    x="40"
                    y="200"
                    width={600 * Math.min(1, evaluation.scored / Math.max(1, evaluation.total))}
                    height="18"
                    fill={C.accent}
                  />
                </g>
              )}
              <text x="40" y="270" fill={C.muted}>
                {done
                  ? `Last result: ${pct(acc, 1)} (interval ${pct(low, 1)} to ${pct(high, 1)}).`
                  : "The result appears here when the run ends."}
              </text>
            </g>
          )}
        </svg>
      )}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
