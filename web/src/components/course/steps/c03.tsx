/** Step c03's "See it" animation: the path of one token through a decoder-only transformer. */
import { AnimStage, C, ease, lerp, span } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { CourseArchitecture } from "@/lib/api";

const EXAMPLE: CourseArchitecture = {
  id: "Qwen/Qwen3-0.6B-Base",
  revision: "example",
  licence: "Apache-2.0",
  family: "qwen3",
  layers: 28,
  width: 1024,
  heads: 16,
  kv_heads: 8,
  attention: "grouped-query",
  head_size: 128,
  mlp_width: 3072,
  mlp_matrices: 3,
  vocab: 151936,
  context: 32768,
  tied_embeddings: true,
  position_encoding: "rotary",
  activation: "silu",
  weights_total: 596049920,
  weights_by_part: {
    embeddings: 155582464,
    attention: 176160768,
    mlp: 264241152,
    norms: 65536,
    head: 0,
  },
  bf16_gb: 1.19,
  int4_gb: 0.3,
  problem_tokens: 48,
  prompt_tokens: 702,
  first_tokens: ["Jan", "et", "’s", " ducks", " lay", " 16"],
};

const mil = (n: number) => (n / 1e6).toFixed(1);
const FW = 720;
const FH = 360;

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${FW} ${FH}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      fontFamily="inherit"
    >
      {children}
    </svg>
  );
}

function Label({
  x,
  y,
  children,
  accent,
  anchor = "middle",
  size = 12,
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  accent?: boolean;
  anchor?: "start" | "middle" | "end";
  size?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fill={accent ? C.accent : C.ink}
      fontWeight={accent ? 600 : 400}
    >
      {children}
    </text>
  );
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  o = 1,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  o?: number;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={C.muted}
      strokeWidth={1.5}
      opacity={o}
      markerEnd="url(#c03-arrow)"
    />
  );
}

function Defs() {
  return (
    <defs>
      <marker
        id="c03-arrow"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto"
      >
        <path d="M0,0 L10,5 L0,10 z" fill={C.muted} />
      </marker>
    </defs>
  );
}

function Scene0({ m, t }: { m: CourseArchitecture; t: number }) {
  const toks = m.first_tokens.slice(0, 5);
  const move = ease(span(t, 0.05, 0.6));
  const blocks = 5;
  const lit = Math.floor(span(t, 0.3, 0.8) * (blocks + 0.99));
  const out = ease(span(t, 0.75, 1));
  const bars = [0.52, 0.22, 0.12, 0.08, 0.06];
  return (
    <Svg>
      <Defs />
      <Label x={70} y={24} anchor="middle">
        Text in
      </Label>
      {toks.map((tok, i) => (
        <g
          key={i}
          transform={`translate(${lerp(10, 12, move)}, ${40 + i * 40})`}
          opacity={1 - 0.6 * move}
        >
          <rect width={120} height={28} rx={4} fill={C.panel} stroke={C.hair} />
          <text x={60} y={19} textAnchor="middle" fontSize={12} fill={C.ink}>
            {tok.replace(/ /g, "·")}
          </text>
        </g>
      ))}
      <Arrow x1={140} y1={130} x2={235} y2={130} o={0.4 + 0.6 * move} />
      <Label x={190} y={118} size={11}>
        tokens
      </Label>
      <Label x={360} y={24} accent>{`${m.layers} identical blocks`}</Label>
      {Array.from({ length: blocks }, (_, i) => {
        const on = i < lit;
        return (
          <g key={i}>
            <rect
              x={250}
              y={40 + i * 46}
              width={220}
              height={34}
              rx={5}
              fill={on ? C.accent : C.panel}
              fillOpacity={on ? 0.35 : 1}
              stroke={on ? C.accent : C.hair}
              strokeWidth={on ? 2 : 1}
            />
            <text x={360} y={62 + i * 46} textAnchor="middle" fontSize={12} fill={C.ink}>
              {i === 3 ? "…" : `block ${i === 4 ? m.layers : i + 1}`}
            </text>
          </g>
        );
      })}
      <Arrow x1={470} y1={130} x2={520} y2={130} o={out} />
      <Label x={610} y={24}>
        Next token: odds
      </Label>
      {bars.map((b, i) => (
        <g key={i}>
          <rect
            x={540}
            y={44 + i * 36}
            width={((150 * b) / 0.52) * out}
            height={22}
            rx={3}
            fill={i === 0 ? C.accent : C.muted}
            opacity={i === 0 ? 1 : 0.5}
          />
          <text x={544} y={60 + i * 36} fontSize={11} fill={C.ink}>
            {i === 0 ? "best token" : ""}
          </text>
        </g>
      ))}
      <Label x={360} y={290} size={13}>
        One token goes in, flows up through the same block again and again, and odds come out.
      </Label>
      <Label x={360} y={314} size={12}>
        The weights live inside the blocks and the two tables at the ends.
      </Label>
    </Svg>
  );
}

function Scene1({ t }: { t: number }) {
  const phase = span(t, 0.1, 0.95) * 6;
  const dotY = lerp(330, 30, ease(span(t, 0.05, 0.95)));
  const ys = [250, 160, 70];
  return (
    <Svg>
      <Defs />
      <line x1={360} y1={340} x2={360} y2={20} stroke={C.accent} strokeWidth={6} opacity={0.35} />
      <Label x={360} y={14} accent>
        residual stream: the highway
      </Label>
      <circle cx={360} cy={dotY} r={9} fill={C.accent} />
      {ys.map((y, b) => {
        const attnOn = Math.floor(phase) === b * 2;
        const mlpOn = Math.floor(phase) === b * 2 + 1;
        return (
          <g key={b}>
            <rect
              x={110}
              y={y}
              width={170}
              height={44}
              rx={5}
              fill={C.panel}
              fillOpacity={1}
              stroke={attnOn ? C.accent : C.hair}
              strokeWidth={attnOn ? 3 : 1}
            />
            <text
              x={195}
              y={y + 19}
              textAnchor="middle"
              fontSize={12}
              fill={C.ink}
              fontWeight={attnOn ? 600 : 400}
            >
              attention
            </text>
            <text x={195} y={y + 35} textAnchor="middle" fontSize={11} fill={C.muted}>
              adds context
            </text>
            <rect
              x={440}
              y={y}
              width={170}
              height={44}
              rx={5}
              fill={C.panel}
              stroke={mlpOn ? C.accent : C.hair}
              strokeWidth={mlpOn ? 3 : 1}
            />
            <text
              x={525}
              y={y + 19}
              textAnchor="middle"
              fontSize={12}
              fill={C.ink}
              fontWeight={mlpOn ? 600 : 400}
            >
              MLP
            </text>
            <text x={525} y={y + 35} textAnchor="middle" fontSize={11} fill={C.muted}>
              transforms the token
            </text>
            <line
              x1={280}
              y1={y + 22}
              x2={354}
              y2={y + 22}
              stroke={attnOn ? C.accent : C.muted}
              strokeWidth={attnOn ? 3 : 1}
              strokeDasharray="4 3"
            />
            <line
              x1={440}
              y1={y + 22}
              x2={366}
              y2={y + 22}
              stroke={mlpOn ? C.accent : C.muted}
              strokeWidth={mlpOn ? 3 : 1}
              strokeDasharray="4 3"
            />
            <text x={20} y={y + 26} fontSize={12} fill={C.muted}>{`block ${3 - b}`}</text>
          </g>
        );
      })}
      <Label x={360} y={352} size={12}>
        Each part reads the stream, adds its result back, nothing is thrown away.
      </Label>
    </Svg>
  );
}

function Scene2({ m, t }: { m: CourseArchitecture; t: number }) {
  const toks = m.first_tokens.slice(0, 6);
  const n = toks.length;
  const weights = toks.map((_, i) => (i === n - 1 ? 0 : [0.5, 0.15, 0.1, 0.45, 0.25][i % 5]));
  const draw = ease(span(t, 0.1, 0.7));
  const per = Math.max(1, Math.round(m.heads / m.kv_heads));
  const hx = (i: number) => 40 + (i + 0.5) * (640 / m.heads);
  const kx = (j: number) => 40 + (j + 0.5) * (640 / m.kv_heads);
  const tx = (i: number) => 60 + i * 100;
  return (
    <Svg>
      <Label x={20} y={22} anchor="start" accent>{`${m.heads} query heads`}</Label>
      {Array.from({ length: m.heads }, (_, i) => {
        const j = Math.min(m.kv_heads - 1, Math.floor(i / per));
        return (
          <g key={i}>
            <line
              x1={hx(i)}
              y1={50}
              x2={kx(j)}
              y2={110}
              stroke={C.accent}
              strokeWidth={1.5}
              opacity={0.7 * draw}
            />
            <circle cx={hx(i)} cy={44} r={7} fill={C.accent} />
          </g>
        );
      })}
      <Label
        x={20}
        y={104}
        anchor="start"
      >{`${m.kv_heads} key/value heads: shared, ${per} queries each`}</Label>
      {Array.from({ length: m.kv_heads }, (_, j) => (
        <rect
          key={j}
          x={kx(j) - 9}
          y={116}
          width={18}
          height={18}
          rx={3}
          fill={C.panel}
          stroke={C.muted}
          strokeWidth={1.5}
        />
      ))}
      <Label x={20} y={170} anchor="start" size={12}>
        The current token (right) looks back at earlier ones; thicker line, more attention.
      </Label>
      {weights.map((w, i) =>
        i === n - 1 ? null : (
          <path
            key={i}
            d={`M ${tx(n - 1) + 40} 270 Q ${(tx(i) + tx(n - 1)) / 2 + 40} ${200 - (n - 1 - i) * 6} ${tx(i) + 40} 270`}
            fill="none"
            stroke={C.accent}
            strokeWidth={1 + 9 * w * draw}
            opacity={0.75 * draw}
            strokeLinecap="round"
          />
        ),
      )}
      {toks.map((tok, i) => (
        <g key={i}>
          <rect
            x={tx(i)}
            y={272}
            width={80}
            height={30}
            rx={4}
            fill={C.panel}
            stroke={i === n - 1 ? C.accent : C.hair}
            strokeWidth={i === n - 1 ? 3 : 1}
          />
          <text x={tx(i) + 40} y={292} textAnchor="middle" fontSize={12} fill={C.ink}>
            {tok.replace(/ /g, "·")}
          </text>
        </g>
      ))}
      <Label x={360} y={335} size={12}>
        Keeping half as many keys and values to store is what grouped-query attention buys.
      </Label>
    </Svg>
  );
}

function Scene3({ m, t }: { m: CourseArchitecture; t: number }) {
  const p = ease(span(t, 0.1, 0.8));
  const cand = ["16", "18", "9", "12", "the"];
  const scores = [0.55, 0.2, 0.1, 0.08, 0.04];
  return (
    <Svg>
      <Defs />
      <Label x={90} y={30}>
        last vector
      </Label>
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x={60}
          y={44 + i * 22}
          width={60}
          height={18}
          rx={2}
          fill={C.muted}
          opacity={0.3 + (0.6 * ((i * 37) % 10)) / 10}
        />
      ))}
      <Label x={90} y={236} size={11}>{`${m.width} numbers`}</Label>
      <Arrow x1={125} y1={130} x2={215} y2={130} o={p} />
      <rect
        x={220}
        y={80}
        width={150}
        height={100}
        rx={6}
        fill={C.panel}
        stroke={C.accent}
        strokeWidth={3}
      />
      <Label x={295} y={122} accent>
        output head
      </Label>
      <Label x={295} y={142} size={11}>
        score per token
      </Label>
      <Label x={295} y={160} size={11}>{`${m.vocab.toLocaleString("en-US")} tokens`}</Label>
      <Arrow x1={375} y1={130} x2={440} y2={130} o={p} />
      {cand.map((c, i) => (
        <g key={i}>
          <text x={448} y={64 + i * 30} fontSize={12} fill={C.ink}>
            {c}
          </text>
          <rect
            x={500}
            y={50 + i * 30}
            width={180 * (scores[i] / 0.55) * p}
            height={18}
            rx={3}
            fill={i === 0 ? C.accent : C.muted}
            opacity={i === 0 ? 1 : 0.5}
          />
        </g>
      ))}
      <rect x={220} y={250} width={150} height={60} rx={6} fill={C.panel} stroke={C.hair} />
      <Label x={295} y={276}>
        embedding table
      </Label>
      <Label x={295} y={294} size={11}>
        reads tokens in
      </Label>
      {m.tied_embeddings ? (
        <g opacity={ease(span(t, 0.55, 0.9))}>
          <line
            x1={295}
            y1={250}
            x2={295}
            y2={182}
            stroke={C.accent}
            strokeWidth={3}
            strokeDasharray="6 4"
          />
          <Label x={310} y={222} anchor="start" accent size={12}>
            the same weights: tied
          </Label>
        </g>
      ) : (
        <Label x={440} y={290} anchor="start" size={12}>
          own separate table
        </Label>
      )}
      <Label x={540} y={340} size={12}>
        The best score is the next token.
      </Label>
    </Svg>
  );
}

function Scene4({ m, t }: { m: CourseArchitecture; t: number }) {
  const w = m.weights_by_part;
  const parts: Array<[string, number, boolean]> = [
    ["Embeddings", w.embeddings, false],
    ["Attention", w.attention, false],
    ["MLP", w.mlp, true],
    ["Norms", w.norms, false],
    ["Head", w.head, false],
  ];
  const total = parts.reduce((a, [, v]) => a + v, 0) || 1;
  const grow = ease(span(t, 0.05, 0.7));
  let x = 30;
  return (
    <Svg>
      <Label
        x={30}
        y={30}
        anchor="start"
        size={13}
      >{`${m.id}: ${mil(m.weights_total)} M weights`}</Label>
      {parts.map(([name, v, hi], i) => {
        const wpx = (v / total) * 660 * grow;
        const x0 = x;
        x += wpx;
        return (
          <rect
            key={name}
            x={x0}
            y={50}
            width={Math.max(wpx, 0)}
            height={54}
            fill={hi ? C.accent : C.muted}
            opacity={hi ? 1 : 0.25 + i * 0.12}
            stroke={C.panel}
            strokeWidth={1}
          />
        );
      })}
      {parts.map(([name, v, hi], i) => (
        <g key={name} opacity={ease(span(t, 0.4 + i * 0.1, 0.8 + i * 0.05))}>
          <rect
            x={30}
            y={134 + i * 34}
            width={14}
            height={14}
            fill={hi ? C.accent : C.muted}
            opacity={hi ? 1 : 0.25 + i * 0.12}
          />
          <text
            x={54}
            y={146 + i * 34}
            fontSize={13}
            fill={hi ? C.accent : C.ink}
            fontWeight={hi ? 600 : 400}
          >
            {`${name}: ${mil(v)} M (${((v / total) * 100).toFixed(1)}%)${name === "Head" && m.tied_embeddings ? " – tied to the embeddings" : ""}`}
          </text>
        </g>
      ))}
    </Svg>
  );
}

function Animation({ step, live }: StepAnimProps) {
  const found = step.architectures?.models.find((x) => x.id.includes("Qwen3-0.6B"));
  const m = found ?? EXAMPLE;
  const w = m.weights_by_part;
  const mlpShare = (w.mlp / (m.weights_total || 1)) * 100;
  return (
    <AnimStage
      stepId="c03"
      title="The path of one token through the model"
      live={live}
      liveScene={4}
      example={!found}
      height={380}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Text becomes tokens, the tokens go up through a tall stack of identical blocks, and out come odds for the next token.",
        },
        {
          title: "The residual stream",
          caption:
            "Every block reads the stream and adds back to it: attention adds context from earlier tokens, the MLP transforms each token.",
          ms: 8000,
        },
        {
          title: "Attention up close",
          caption:
            "The current token looks back at earlier ones, and several query heads share one key and value head.",
        },
        {
          title: "The output head",
          caption:
            "The last vector is turned into a score for every token of the vocabulary; Qwen3 ties this table to its embeddings.",
        },
        {
          title: "Where the weights are",
          caption:
            "The MLP, shown in orange, holds the biggest share of the weights, then attention and the embeddings.",
        },
      ]}
      facts={
        <p>
          {`${m.id} has ${m.layers} blocks, ${m.width} numbers per token, ${m.heads} query heads sharing ${m.kv_heads} key/value heads, and ${m.vocab.toLocaleString("en-US")} tokens in its vocabulary. Weights: ${mil(w.embeddings)} M embeddings, ${mil(w.attention)} M attention, ${mil(w.mlp)} M MLP (${mlpShare.toFixed(0)}% of ${mil(m.weights_total)} M), ${mil(w.norms)} M norms, ${mil(w.head)} M head${m.tied_embeddings ? " (tied to the embeddings)" : ""}.`}
        </p>
      }
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Scene0 m={m} t={t} />
        ) : scene === 1 ? (
          <Scene1 t={t} />
        ) : scene === 2 ? (
          <Scene2 m={m} t={t} />
        ) : scene === 3 ? (
          <Scene3 m={m} t={t} />
        ) : (
          <Scene4 m={m} t={t} />
        )
      }
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
