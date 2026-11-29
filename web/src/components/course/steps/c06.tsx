/** Step c06's "See it" animation: choosing a model is sieving candidates by hard limits (AC12.5.14). */
import { AnimStage, C, ease, lerp, span, type StageContext } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";

type Candidate = {
  key: string;
  name: string;
  match: string | null;
  gb: number;
  licence: string;
  /** The sieve (1..4) that removes it; 0 = survives. */
  out: number;
  reason: string;
  score: number | null;
};

const LIMIT_GB = 8;
const WINNER_SCORE = 79.0;

function candidates(step: StepAnimProps["step"]): Candidate[] {
  const gb = (match: string, fallback: number) => {
    const found = step.architectures?.models.find((m) => m.id.includes(match));
    return found && Number.isFinite(found.bf16_gb) ? found.bf16_gb : fallback;
  };
  return [
    {
      key: "pythia",
      name: "Pythia-31M",
      match: "pythia",
      gb: gb("pythia", 0.06),
      licence: "Apache-2.0",
      out: 4,
      reason: "scores far lower",
      score: null,
    },
    {
      key: "smollm2",
      name: "SmolLM2-360M",
      match: "SmolLM2",
      gb: gb("SmolLM2", 0.72),
      licence: "Apache-2.0",
      out: 4,
      reason: "scores lower",
      score: null,
    },
    {
      key: "qwen25",
      name: "Qwen2.5-0.5B",
      match: "Qwen2.5",
      gb: gb("Qwen2.5", 0.99),
      licence: "Apache-2.0",
      out: 4,
      reason: "scores lower",
      score: null,
    },
    {
      key: "q06",
      name: "Qwen3-0.6B-Base",
      match: "Qwen3-0.6B",
      gb: gb("Qwen3-0.6B", 1.19),
      licence: "Apache-2.0",
      out: 4,
      reason: "59.7% < 79.0%",
      score: 59.7,
    },
    {
      key: "q17",
      name: "Qwen3-1.7B-Base",
      match: "Qwen3-1.7B",
      gb: gb("Qwen3-1.7B", 3.4),
      licence: "Apache-2.0",
      out: 0,
      reason: "chosen",
      score: WINNER_SCORE,
    },
    {
      key: "llama",
      name: "Llama-3.2-1B",
      match: null,
      gb: 2.5,
      licence: "gated licence",
      out: 2,
      reason: "gated: account",
      score: null,
    },
    {
      key: "gemma",
      name: "Gemma-3-1B",
      match: null,
      gb: 2.0,
      licence: "gated licence",
      out: 2,
      reason: "gated: account",
      score: null,
    },
    {
      key: "big",
      name: "8B dense model",
      match: null,
      gb: 16,
      licence: "open",
      out: 1,
      reason: "16 GB > 8 GB",
      score: null,
    },
    {
      key: "chat",
      name: "Qwen3-1.7B chat",
      match: null,
      gb: gb("Qwen3-1.7B", 3.4),
      licence: "Apache-2.0",
      out: 3,
      reason: "chat-tuned",
      score: null,
    },
  ];
}

const SIEVES = [
  "All candidates",
  `Sieve 1: fits fine-tuning in ${LIMIT_GB} GB`,
  "Sieve 2: open licence, no account",
  "Sieve 3: a base model, not chat-tuned",
  "Sieve 4: best base accuracy",
];

const W = 560;
const CARD_W = 176;
const CARD_H = 94;

function Funnel({ cands, scene, t }: { cands: Candidate[]; scene: number; t: number }) {
  return (
    <svg viewBox={`0 0 ${W} 372`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <text
        x={W / 2}
        y={24}
        textAnchor="middle"
        fontSize={16}
        fontWeight={600}
        fill={scene === 0 ? C.ink : C.accent}
      >
        {SIEVES[scene]}
      </text>
      {cands.map((c, i) => {
        const x = 4 + (i % 3) * (CARD_W + 6);
        const y = 40 + Math.floor(i / 3) * (CARD_H + 8);
        let fade = 1;
        let tag = 0;
        if (c.out > 0) {
          if (scene > c.out) {
            fade = 0.28;
            tag = 1;
          } else if (scene === c.out) {
            const p = ease(span(t, 0.25, 0.7));
            fade = lerp(1, 0.28, p);
            tag = p;
          }
        }
        const winner = c.out === 0;
        const final = winner && scene === 4;
        return (
          <g key={c.key} opacity={fade}>
            <rect
              x={x}
              y={y}
              width={CARD_W}
              height={CARD_H}
              rx={6}
              fill={C.panel}
              stroke={winner ? C.accent : C.hair}
              strokeWidth={winner ? (final ? 3 : 1.5) : 1}
            />
            <text
              x={x + 8}
              y={y + 22}
              fontSize={14}
              fontWeight={600}
              fill={winner ? C.accent : C.ink}
            >
              {c.name}
            </text>
            <text x={x + 8} y={y + 42} fontSize={12} fill={C.muted}>
              {`${c.gb.toFixed(1)} GB bf16`}
            </text>
            <text x={x + 8} y={y + 58} fontSize={12} fill={C.muted}>
              {c.licence}
            </text>
            {scene >= 4 && c.score !== null ? (
              <text x={x + 8} y={y + 74} fontSize={12} fill={winner ? C.accent : C.muted}>
                {`dev ${c.score.toFixed(1)}%`}
              </text>
            ) : null}
            {tag > 0 ? (
              <g opacity={tag}>
                <rect
                  x={x + 6}
                  y={y + CARD_H - 22}
                  width={CARD_W - 12}
                  height={18}
                  rx={4}
                  fill={C.danger}
                  opacity={0.18}
                />
                <text
                  x={x + CARD_W / 2}
                  y={y + CARD_H - 9}
                  textAnchor="middle"
                  fontSize={12}
                  fill={C.danger}
                >
                  {c.reason}
                </text>
              </g>
            ) : null}
            {final ? (
              <text
                x={x + CARD_W - 8}
                y={y + 22}
                textAnchor="end"
                fontSize={12}
                fontWeight={600}
                fill={C.accent}
              >
                chosen
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function Animation({ step, live }: StepAnimProps) {
  const cands = candidates(step);
  const win = cands.find((c) => c.key === "q17") as Candidate;
  const example = !step.architectures;
  const left = (s: number) => cands.filter((c) => c.out === 0 || c.out > s).length;
  return (
    <AnimStage
      stepId="c06"
      title="Choosing a model: sieve the candidates"
      live={live}
      liveScene={4}
      example={example}
      height={380}
      scenes={[
        {
          title: "The big picture",
          caption: `Nine models drop into a funnel. Each sieve is a hard limit; whatever fails it is knocked out with its reason. The orange card is the one left at the end.`,
        },
        {
          title: "Memory",
          caption: `Sieve 1: fine-tuning must fit in ${LIMIT_GB} GB. The 8B dense model needs about 16 GB for its weights alone and drops out.`,
        },
        {
          title: "Licence",
          caption:
            "Sieve 2: no account and no accepted licence. Llama and Gemma are gated behind both, so they drop out.",
        },
        {
          title: "Base model",
          caption:
            "Sieve 3: the model must be a base model that continues a prompt. The chat-tuned variant drops out.",
        },
        {
          title: "Your numbers",
          caption: `Sieve 4: best accuracy on the same test (step 5). Qwen3-1.7B-Base is left, with ${win.gb.toFixed(1)} GB in bf16 and ${WINNER_SCORE.toFixed(1)}% on the dev split.`,
        },
      ]}
      facts={
        <p>
          {`Qwen3-1.7B-Base: ${win.gb.toFixed(1)} GB in bf16 (limit ${LIMIT_GB} GB), Apache-2.0, ${WINNER_SCORE.toFixed(1)}% on dev against 59.7% for Qwen3-0.6B-Base. Candidates left after each sieve: ${[0, 1, 2, 3, 4].map((s) => left(s)).join(", ")}.`}
        </p>
      }
    >
      {({ scene, t }: StageContext) => <Funnel cands={cands} scene={scene} t={t} />}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
