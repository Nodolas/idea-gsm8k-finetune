/**
 * Step c04's "See it" animation: five designs side by side (AC12.5.14, AC12.5.15).
 *
 * From the big picture (five stacks of blocks) down to the parts: attention heads, the MLP, where the
 * weights sit, and what they cost in memory. Real numbers come from `step.architectures.models`.
 */
import { AnimStage, C, SERIES, ease, lerp, num, span } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { CourseArchitecture } from "@/lib/api";

const W = 760;
const H = 360;

interface Row {
  name: string;
  layers: number;
  width: number;
  heads: number;
  kv: number;
  mlpMatrices: number;
  activation: string;
  tied: boolean;
  total: number;
  parts: { embeddings: number; attention: number; mlp: number; other: number };
  bf16: number;
  int4: number;
}

function shortName(id: string): string {
  return (id.split("/").pop() ?? id).replace(/-Base$/i, "");
}

function toRow(m: CourseArchitecture): Row {
  const p = m.weights_by_part;
  return {
    name: shortName(m.id),
    layers: m.layers,
    width: m.width,
    heads: m.heads,
    kv: m.kv_heads,
    mlpMatrices: m.mlp_matrices,
    activation: m.activation,
    tied: m.tied_embeddings,
    total: m.weights_total,
    parts: {
      embeddings: p.embeddings,
      attention: p.attention,
      mlp: p.mlp,
      other: p.norms + p.head,
    },
    bf16: m.bf16_gb,
    int4: m.int4_gb,
  };
}

/** Made-up but realistic numbers, only used when the inspection has not run. */
const EXAMPLE: Row[] = [
  ["pythia-31m", 6, 256, 8, 8, 2, "gelu", false, 30.5e6, [16.1, 4.7, 6.3, 3.4], 0.06, 0.02],
  ["SmolLM2-360M", 32, 960, 15, 5, 3, "silu", true, 362e6, [47, 92, 221, 2], 0.72, 0.18],
  ["Qwen2.5-0.5B", 24, 896, 14, 2, 3, "silu", true, 494e6, [136, 59, 299, 0], 0.99, 0.25],
  ["Qwen3-0.6B", 28, 1024, 16, 8, 3, "silu", true, 596e6, [156, 176, 264, 0], 1.19, 0.3],
  ["Qwen3-1.7B", 28, 2048, 16, 8, 3, "silu", true, 1720e6, [311, 503, 906, 0], 3.41, 0.85],
].map((r) => {
  const [name, layers, width, heads, kv, mat, act, tied, total, parts, bf16, int4] = r as [
    string,
    number,
    number,
    number,
    number,
    number,
    string,
    boolean,
    number,
    number[],
    number,
    number,
  ];
  return {
    name,
    layers,
    width,
    heads,
    kv,
    mlpMatrices: mat,
    activation: act,
    tied,
    total,
    parts: {
      embeddings: parts[0] * 1e6,
      attention: parts[1] * 1e6,
      mlp: parts[2] * 1e6,
      other: parts[3] * 1e6,
    },
    bf16,
    int4,
  };
});

const millions = (n: number) => `${Math.round(n / 1e6)}M`;

function Txt(props: {
  x: number;
  y: number;
  children: React.ReactNode;
  anchor?: "start" | "middle" | "end";
  fill?: string;
  size?: number;
  bold?: boolean;
}) {
  return (
    <text
      x={props.x}
      y={props.y}
      textAnchor={props.anchor ?? "middle"}
      fontSize={props.size ?? 12}
      fill={props.fill ?? C.ink}
      fontWeight={props.bold ? 600 : 400}
    >
      {props.children}
    </text>
  );
}

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      {children}
    </svg>
  );
}

// ---------------------------------------------------------------- scene 0: stacks

function Stacks({ rows, t }: { rows: Row[]; t: number }) {
  const maxL = Math.max(...rows.map((r) => r.layers));
  const maxW = Math.max(...rows.map((r) => r.width));
  const maxTotal = Math.max(...rows.map((r) => r.total));
  const slot = W / rows.length;
  const base = 262;
  return (
    <Svg>
      <Txt x={W / 2} y={22} size={13} fill={C.muted}>
        Height = layers, width = hidden width
      </Txt>
      {rows.map((r, i) => {
        const p = ease(span(t, i * 0.1, 0.55 + i * 0.1));
        const h = lerp(0, (r.layers / maxL) * 200, p);
        const w = (r.width / maxW) * 100 + 24;
        const cx = slot * (i + 0.5);
        const biggest = r.total === maxTotal;
        const step = h / r.layers;
        return (
          <g key={r.name}>
            <rect
              x={cx - w / 2}
              y={base - h}
              width={w}
              height={h}
              rx={3}
              fill={biggest ? C.accent : C.panel}
              fillOpacity={biggest ? 0.35 : 1}
              stroke={biggest ? C.accent : C.muted}
              strokeWidth={biggest ? 2 : 1}
            />
            {step >= 3
              ? Array.from({ length: r.layers - 1 }, (_, k) => (
                  <line
                    key={k}
                    x1={cx - w / 2}
                    x2={cx + w / 2}
                    y1={base - (k + 1) * step}
                    y2={base - (k + 1) * step}
                    stroke={C.hair}
                    strokeWidth={1}
                  />
                ))
              : null}
            <Txt x={cx} y={base + 20} bold>
              {r.name}
            </Txt>
            <Txt
              x={cx}
              y={base + 36}
              size={11}
              fill={C.muted}
            >{`${r.layers} layers, ${r.width} wide`}</Txt>
            <Txt x={cx} y={base + 52} size={12} fill={biggest ? C.accent : C.ink} bold={biggest}>
              {`${millions(r.total)} weights`}
            </Txt>
          </g>
        );
      })}
    </Svg>
  );
}

// ---------------------------------------------------------------- scene 1: heads

function Heads({ rows, t }: { rows: Row[]; t: number }) {
  const maxHeads = Math.max(...rows.map((r) => r.heads));
  const gap = Math.min(24, 380 / maxHeads);
  const x0 = 200;
  const rowH = 62;
  return (
    <Svg>
      <Txt x={x0} y={20} anchor="start" size={12} fill={C.muted}>
        Grey: query heads. Orange: key-value pairs they share.
      </Txt>
      {rows.map((r, i) => {
        const p = ease(span(t, i * 0.12, 0.4 + i * 0.12));
        const y = 56 + i * rowH;
        const group = r.heads / r.kv;
        const grouped = r.kv < r.heads;
        return (
          <g key={r.name} opacity={p}>
            <Txt x={8} y={y + 20} anchor="start" bold>
              {r.name}
            </Txt>
            <Txt x={8} y={y + 36} anchor="start" size={11} fill={C.muted}>
              {`${r.heads} heads, ${r.kv} key-value`}
            </Txt>
            {Array.from({ length: r.kv }, (_, k) => {
              const first = k * group;
              const cx = x0 + (first + (group - 1) / 2) * gap;
              return (
                <g key={k}>
                  {Array.from({ length: Math.round(group) }, (_, q) => {
                    const qx = x0 + (first + q) * gap;
                    return (
                      <g key={q}>
                        <line
                          x1={cx}
                          y1={y + 40}
                          x2={qx}
                          y2={y + 12}
                          stroke={C.hair}
                          strokeWidth={1}
                        />
                        <circle cx={qx} cy={y + 12} r={4.5} fill={C.muted} />
                      </g>
                    );
                  })}
                  <circle cx={cx} cy={y + 42} r={5.5} fill={C.accent} />
                </g>
              );
            })}
            <Txt
              x={W - 8}
              y={y + 26}
              anchor="end"
              size={12}
              fill={grouped ? C.accent : C.muted}
              bold={grouped}
            >
              {grouped
                ? `${num(group, group % 1 ? 1 : 0)} heads per pair: less to store`
                : "one pair per head"}
            </Txt>
          </g>
        );
      })}
    </Svg>
  );
}

// ---------------------------------------------------------------- scene 2: MLP

function Mlp({ rows, t }: { rows: Row[]; t: number }) {
  const rowH = 62;
  return (
    <Svg>
      <Txt x={200} y={20} anchor="start" size={12} fill={C.muted}>
        The MLP inside each block: the gate (orange) is the third matrix.
      </Txt>
      {rows.map((r, i) => {
        const p = ease(span(t, i * 0.12, 0.4 + i * 0.12));
        const y = 40 + i * rowH;
        const names = r.mlpMatrices === 3 ? ["gate", "up", "down"] : ["up", "down"];
        return (
          <g key={r.name} opacity={p}>
            <Txt x={8} y={y + 24} anchor="start" bold>
              {r.name}
            </Txt>
            <Txt
              x={8}
              y={y + 40}
              anchor="start"
              size={11}
              fill={C.muted}
            >{`${r.mlpMatrices} matrices, ${r.activation}`}</Txt>
            {names.map((n, k) => {
              const isGate = n === "gate";
              return (
                <g key={n}>
                  <rect
                    x={210 + k * 110}
                    y={y + 6}
                    width={92}
                    height={40}
                    rx={3}
                    fill={isGate ? C.accent : C.panel}
                    fillOpacity={isGate ? 0.4 : 1}
                    stroke={isGate ? C.accent : C.muted}
                    strokeWidth={isGate ? 2 : 1}
                  />
                  <Txt x={256 + k * 110} y={y + 31} bold={isGate}>
                    {n}
                  </Txt>
                </g>
              );
            })}
            <Txt
              x={W - 8}
              y={y + 31}
              anchor="end"
              size={12}
              fill={r.mlpMatrices === 3 ? C.accent : C.muted}
            >
              {r.mlpMatrices === 3 ? "gated" : "plain"}
            </Txt>
          </g>
        );
      })}
    </Svg>
  );
}

// ---------------------------------------------------------------- scene 3: weights by part

function Parts({ rows, t }: { rows: Row[]; t: number }) {
  const maxTotal = Math.max(...rows.map((r) => r.total));
  const x0 = 150;
  const full = 470;
  const colours = [C.accent, SERIES[1], SERIES[2], SERIES[3]];
  const keys = ["embeddings", "attention", "mlp", "other"] as const;
  return (
    <Svg>
      <g fontSize={12}>
        {keys.map((k, i) => (
          <g key={k}>
            <rect x={150 + i * 120} y={10} width={12} height={12} fill={colours[i]} />
            <Txt
              x={168 + i * 120}
              y={21}
              anchor="start"
              fill={i === 0 ? C.accent : C.ink}
              bold={i === 0}
            >
              {k}
            </Txt>
          </g>
        ))}
      </g>
      {rows.map((r, i) => {
        const p = ease(span(t, i * 0.1, 0.5 + i * 0.1));
        const y = 44 + i * 58;
        const scale = (full / maxTotal) * p;
        let x = x0;
        const share = Math.round((r.parts.embeddings / r.total) * 100);
        return (
          <g key={r.name}>
            <Txt x={8} y={y + 18} anchor="start" bold>
              {r.name}
            </Txt>
            <Txt
              x={8}
              y={y + 34}
              anchor="start"
              size={11}
              fill={C.muted}
            >{`${millions(r.total)} weights`}</Txt>
            {keys.map((k, j) => {
              const w = r.parts[k] * scale;
              const rect = <rect key={k} x={x} y={y} width={w} height={30} fill={colours[j]} />;
              x += w;
              return rect;
            })}
            <Txt x={x0 + (r.parts.embeddings * scale) / 2} y={y + 20} size={12} fill={C.bg} bold>
              {r.parts.embeddings * scale > 40 ? `${share}%` : ""}
            </Txt>
            <Txt
              x={W - 8}
              y={y + 20}
              anchor="end"
              fill={C.accent}
              bold
            >{`${share}% embeddings`}</Txt>
          </g>
        );
      })}
    </Svg>
  );
}

// ---------------------------------------------------------------- scene 4: memory

function Memory({ rows, t }: { rows: Row[]; t: number }) {
  const axis = Math.max(9, ...rows.map((r) => r.bf16 * 1.1));
  const x0 = 150;
  const full = 480;
  const sx = (gb: number) => x0 + (gb / axis) * full;
  return (
    <Svg>
      <line
        x1={sx(8)}
        x2={sx(8)}
        y1={28}
        y2={H - 14}
        stroke={C.danger}
        strokeWidth={2}
        strokeDasharray="6 4"
      />
      <Txt x={sx(8)} y={20} fill={C.danger} bold>
        8 GB: the card
      </Txt>
      {rows.map((r, i) => {
        const p = ease(span(t, i * 0.1, 0.5 + i * 0.1));
        const y = 40 + i * 58;
        return (
          <g key={r.name}>
            <Txt x={8} y={y + 22} anchor="start" bold>
              {r.name}
            </Txt>
            <rect
              x={x0}
              y={y}
              width={Math.max(1, (sx(r.bf16) - x0) * p)}
              height={16}
              fill={SERIES[1]}
            />
            <rect
              x={x0}
              y={y + 20}
              width={Math.max(1, (sx(r.int4) - x0) * p)}
              height={16}
              fill={C.accent}
            />
            <Txt
              x={sx(r.bf16) * p + x0 * (1 - p) + 6}
              y={y + 13}
              anchor="start"
              size={11}
            >{`${num(r.bf16)} GB bf16`}</Txt>
            <Txt
              x={sx(r.int4) * p + x0 * (1 - p) + 6}
              y={y + 33}
              anchor="start"
              size={11}
              fill={C.accent}
              bold
            >
              {`${num(r.int4)} GB 4-bit`}
            </Txt>
          </g>
        );
      })}
    </Svg>
  );
}

// ---------------------------------------------------------------- the step

function Animation({ step, live }: StepAnimProps) {
  const models = step.architectures?.models ?? [];
  const real = models.length > 0;
  const rows = real ? models.map(toRow) : EXAMPLE;
  const biggest = rows.reduce((a, b) => (b.total > a.total ? b : a));
  const gqa = rows.filter((r) => r.kv < r.heads);
  const embTop = rows.reduce((a, b) =>
    b.parts.embeddings / b.total > a.parts.embeddings / a.total ? b : a,
  );
  const embShare = Math.round((embTop.parts.embeddings / embTop.total) * 100);

  return (
    <AnimStage
      stepId="c04"
      title="Five designs, one recipe"
      live={live}
      liveScene={0}
      example={!real}
      height={400}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Every model is a stack of identical blocks. Taller means more layers, wider means a wider hidden vector; the weights count sits under each stack.",
          ms: 7000,
        },
        {
          title: "Attention heads",
          caption:
            "Grey dots are query heads, orange dots the key-value pairs they read from. Where several heads share one pair (grouped-query), the model stores less per token.",
        },
        {
          title: "The MLP",
          caption:
            "Most models use a gated MLP with three matrices (the orange gate); Pythia has the older plain MLP with two.",
        },
        {
          title: "Weights by part",
          caption:
            "Each bar is the model's weights split into embeddings (orange), attention, MLP and the rest. The small models spend a big share on the embedding table.",
        },
        {
          title: "Memory vs 8 GB",
          caption:
            "The memory to hold the weights alone, in bf16 (blue) and 4-bit (orange), against the 8 GB of the card.",
        },
      ]}
      facts={
        <ul className="list-disc pl-5">
          {live ? (
            <li>Live: the inspection is reading the five model configurations now.</li>
          ) : null}
          <li>{`${biggest.name} is the largest: ${millions(biggest.total)} weights, ${biggest.layers} layers, ${biggest.width} wide.`}</li>
          <li>
            {gqa.length > 0
              ? `Grouped-query: ${gqa.map((r) => `${r.name} (${r.heads} heads, ${r.kv} key-value)`).join(", ")}.`
              : "Every model here has one key-value pair per head."}
          </li>
          <li>{`${embTop.name} puts ${embShare}% of its weights in the embedding table.`}</li>
          <li>{`Weights alone: ${rows.map((r) => `${r.name} ${num(r.bf16)} GB bf16, ${num(r.int4)} GB 4-bit`).join("; ")}. The card has 8 GB.`}</li>
        </ul>
      }
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Stacks rows={rows} t={t} />
        ) : scene === 1 ? (
          <Heads rows={rows} t={t} />
        ) : scene === 2 ? (
          <Mlp rows={rows} t={t} />
        ) : scene === 3 ? (
          <Parts rows={rows} t={t} />
        ) : (
          <Memory rows={rows} t={t} />
        )
      }
    </AnimStage>
  );
}

const stepModule: StepModule = { Animation };
export default stepModule;
