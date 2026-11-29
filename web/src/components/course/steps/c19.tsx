/** Step c19's "See it" animation: what has to fit in the 8 GB card for each approach. */
import { AnimStage, C, SERIES, ease, lerp, num, span } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";

interface Row {
  label: string;
  full: number;
  lora: number;
  qlora: number;
  fullFits: boolean;
  loraFits: boolean;
  qloraFits: boolean;
}

const USABLE_GB = 6.5;

const EXAMPLE: Row[] = [
  {
    label: "Qwen3-0.6B",
    full: 9.5,
    lora: 1.4,
    qlora: 0.5,
    fullFits: false,
    loraFits: true,
    qloraFits: true,
  },
  {
    label: "Qwen3-1.7B",
    full: 27.5,
    lora: 3.7,
    qlora: 1.2,
    fullFits: false,
    loraFits: true,
    qloraFits: true,
  },
];

function shortName(model: string): string {
  const last = model.split("/").pop() ?? model;
  return last.replace(/-Base$/, "");
}

/** The fit verdict in words; example rows say it as an example, never as the table's verdict. */
function fitWord(fits: boolean, example: boolean): string {
  if (example) return fits ? "would fit (example)" : "would not fit (example)";
  return fits ? "Fits in 8 GB" : "Does not fit";
}

function rowsOf(step: StepAnimProps["step"]): { rows: Row[]; example: boolean } {
  const rows: Row[] = [];
  for (const m of step.memory ?? []) {
    if (m.full_gb === null || m.lora_gb === null || m.qlora_gb === null) continue;
    rows.push({
      label: shortName(m.model),
      full: m.full_gb,
      lora: m.lora_gb,
      qlora: m.qlora_gb,
      fullFits: m.full_fits ?? m.full_gb <= USABLE_GB,
      loraFits: m.lora_fits ?? m.lora_gb <= USABLE_GB,
      qloraFits: m.qlora_fits ?? m.qlora_gb <= USABLE_GB,
    });
  }
  return rows.length > 0 ? { rows, example: false } : { rows: EXAMPLE, example: true };
}

const FONT = 12;

function Animation({ step, live }: StepAnimProps) {
  const { rows, example } = rowsOf(step);
  const focus = rows.find((r) => /1\.7/.test(r.label)) ?? rows[rows.length - 1];
  const approaches = [
    { name: "Prompting", gb: null as number | null },
    { name: "Full fine-tuning", gb: focus.full, fits: focus.fullFits },
    { name: "LoRA", gb: focus.lora, fits: focus.loraFits },
    { name: "QLoRA", gb: focus.qlora, fits: focus.qloraFits },
  ];

  return (
    <AnimStage
      stepId="c19"
      title="What must fit in 8 GB"
      live={live}
      liveScene={2}
      example={example}
      height={380}
      scenes={[
        {
          title: "The big picture",
          caption: `Each approach has to pack its memory into the 8 GB card for ${focus.label}: full fine-tuning overflows, LoRA fits, QLoRA fits with room to spare.`,
        },
        {
          title: "Bytes per weight",
          caption:
            "Prompting keeps 2 bytes a weight. Full fine-tuning adds a gradient and the optimizer's states (orange), 16 bytes in all. LoRA keeps the frozen base plus a tiny adapter; QLoRA stores the base in 4 bits.",
        },
        {
          title: "Your numbers",
          caption:
            "Gigabytes per model and approach against the dashed 8 GB line, each marked as fitting or not.",
        },
        {
          title: "Activations",
          caption:
            "On top of the weights, the activations grow with the batch size times the sequence length, so the real peak is higher than the table.",
        },
      ]}
      facts={
        <ul className="list-disc pl-5">
          {rows.map((r) => (
            <li key={r.label}>
              {`${r.label}: full ${num(r.full, 1)} GB (${fitWord(r.fullFits, example)}), LoRA ${num(r.lora, 1)} GB (${fitWord(r.loraFits, example)}), QLoRA ${num(r.qlora, 1)} GB (${fitWord(r.qloraFits, example)}).`}
            </li>
          ))}
          <li>
            Bytes per weight: prompting 2, full fine-tuning 16, LoRA about 2, QLoRA about 0.55.
          </li>
        </ul>
      }
    >
      {({ scene, t }) => {
        if (scene === 0) {
          const k = ease(span(t, 0.05, 0.85));
          const H = 230;
          const top = 70;
          return (
            <svg
              viewBox="0 0 760 380"
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
            >
              <text x={380} y={26} textAnchor="middle" fontSize={14} fill={C.ink}>
                {`Packing ${focus.label} into an 8 GB suitcase`}
              </text>
              {approaches.slice(1).map((a, i) => {
                const x = 90 + i * 220;
                const gb = a.gb ?? 0;
                const h = Math.min(gb / 8, 1) * H * k;
                const spill = gb > 8 ? Math.min((gb - 8) / 8, 1.4) * 50 * k : 0;
                const isFull = i === 0;
                const color = isFull ? C.accent : C.muted;
                return (
                  <g key={a.name}>
                    <rect
                      x={x}
                      y={top}
                      width={150}
                      height={H}
                      fill="none"
                      stroke={C.ink}
                      strokeWidth={2}
                      rx={6}
                    />
                    <rect
                      x={x}
                      y={top + H - h}
                      width={150}
                      height={h}
                      fill={color}
                      opacity={0.75}
                      rx={4}
                    />
                    {spill > 0 ? (
                      <rect
                        x={x + 10}
                        y={top - spill}
                        width={130}
                        height={spill}
                        fill={C.danger}
                        opacity={0.8}
                        rx={4}
                      />
                    ) : null}
                    <text
                      x={x + 75}
                      y={top + H + 20}
                      textAnchor="middle"
                      fontSize={FONT + 1}
                      fill={isFull ? C.accent : C.ink}
                    >
                      {a.name}
                    </text>
                    <text
                      x={x + 75}
                      y={top + H + 38}
                      textAnchor="middle"
                      fontSize={FONT}
                      fill={C.muted}
                    >
                      {k > 0.9 ? `${num(gb, 1)} GB: ${a.fits ? "fits" : "does not close"}` : " "}
                    </text>
                  </g>
                );
              })}
              <text x={380} y={58} textAnchor="middle" fontSize={FONT} fill={C.muted}>
                8 GB card
              </text>
            </svg>
          );
        }
        if (scene === 1) {
          const k = ease(span(t, 0.05, 0.8));
          const unit = 12; // px per byte
          const base = 330;
          const cols = [
            { name: "Prompting", parts: [{ n: "weights", b: 2, hot: false }] },
            {
              name: "Full fine-tuning",
              parts: [
                { n: "weights 2", b: 2, hot: false },
                { n: "gradient 2", b: 2, hot: true },
                { n: "optimizer + master copy 12", b: 12, hot: true },
              ],
            },
            {
              name: "LoRA",
              parts: [
                { n: "frozen weights 2", b: 2, hot: false },
                { n: "adapter", b: 0.1, hot: true },
              ],
            },
            {
              name: "QLoRA",
              parts: [
                { n: "4-bit weights 0.55", b: 0.55, hot: false },
                { n: "adapter", b: 0.1, hot: true },
              ],
            },
          ];
          return (
            <svg
              viewBox="0 0 760 380"
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
            >
              <text x={380} y={22} textAnchor="middle" fontSize={14} fill={C.ink}>
                Bytes held per weight
              </text>
              {cols.map((c, i) => {
                const x = 40 + i * 180;
                let y = base;
                const total = c.parts.reduce((s, p) => s + p.b, 0);
                return (
                  <g key={c.name}>
                    {c.parts.map((p) => {
                      const h = Math.max(p.b * unit * k, p.b > 0 ? 3 : 0);
                      y -= h;
                      return (
                        <g key={p.n}>
                          <rect
                            x={x}
                            y={y}
                            width={130}
                            height={h}
                            fill={p.hot ? C.accent : C.muted}
                            opacity={p.hot ? 0.9 : 0.55}
                            stroke={C.panel}
                          />
                          {h > 16 ? (
                            <text
                              x={x + 65}
                              y={y + h / 2 + 4}
                              textAnchor="middle"
                              fontSize={FONT}
                              fill={C.ink}
                            >
                              {p.n}
                            </text>
                          ) : null}
                        </g>
                      );
                    })}
                    <text
                      x={x + 65}
                      y={base + 20}
                      textAnchor="middle"
                      fontSize={FONT + 1}
                      fill={C.ink}
                    >
                      {c.name}
                    </text>
                    <text
                      x={x + 65}
                      y={base + 38}
                      textAnchor="middle"
                      fontSize={FONT}
                      fill={C.muted}
                    >
                      {`about ${num(total, total < 1 ? 2 : 0)} bytes`}
                    </text>
                  </g>
                );
              })}
            </svg>
          );
        }
        if (scene === 2) {
          const maxGb = Math.max(10, ...rows.flatMap((r) => [r.full, r.lora, r.qlora]));
          const W = 420;
          const x0 = 130;
          const pitch = 14;
          const group = pitch * 3 + 10;
          const k = ease(span(t, 0.05, 0.8));
          const lineX = x0 + (8 / maxGb) * W;
          return (
            <svg
              viewBox="0 0 760 380"
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
            >
              <text x={380} y={18} textAnchor="middle" fontSize={14} fill={C.ink}>
                GB needed per model
              </text>
              {rows.slice(0, 5).map((r, gi) => {
                const y0 = 36 + gi * group;
                const bars = [
                  { n: "Full", v: r.full, fits: r.fullFits, hot: true },
                  { n: "LoRA", v: r.lora, fits: r.loraFits, hot: false },
                  { n: "QLoRA", v: r.qlora, fits: r.qloraFits, hot: false },
                ];
                return (
                  <g key={r.label}>
                    <text
                      x={x0 - 8}
                      y={y0 + pitch * 1.5 + 4}
                      textAnchor="end"
                      fontSize={FONT}
                      fill={C.ink}
                    >
                      {r.label}
                    </text>
                    {bars.map((b, bi) => {
                      const y = y0 + bi * pitch;
                      const w = Math.max((b.v / maxGb) * W * k, 2);
                      return (
                        <g key={b.n}>
                          <rect
                            x={x0}
                            y={y}
                            width={w}
                            height={pitch - 3}
                            fill={b.hot ? C.accent : SERIES[bi]}
                            opacity={b.fits ? 0.85 : 0.45}
                          />
                          {k > 0.9 ? (
                            <text
                              x={x0 + w + 6}
                              y={y + pitch - 4}
                              fontSize={11}
                              fill={b.fits ? C.ink : C.danger}
                            >
                              {`${b.n} ${num(b.v, 1)} GB, ${fitWord(b.fits, example)}`}
                            </text>
                          ) : null}
                        </g>
                      );
                    })}
                  </g>
                );
              })}
              <line
                x1={lineX}
                x2={lineX}
                y1={26}
                y2={370}
                stroke={C.danger}
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <text x={lineX + 4} y={376} fontSize={FONT} fill={C.danger}>
                8 GB
              </text>
            </svg>
          );
        }
        // scene 3: activations
        const batch = Math.round(lerp(1, 4, ease(span(t, 0.1, 0.8))));
        const seq = 12;
        return (
          <svg viewBox="0 0 760 380" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            <text x={380} y={24} textAnchor="middle" fontSize={14} fill={C.ink}>
              Activations: batch × sequence
            </text>
            <rect x={60} y={80} width={150} height={150} fill={C.muted} opacity={0.5} />
            <text x={135} y={160} textAnchor="middle" fontSize={FONT} fill={C.ink}>
              weights
            </text>
            <rect x={220} y={190} width={40} height={40} fill={C.accent} opacity={0.9} />
            <text x={240} y={250} textAnchor="middle" fontSize={FONT} fill={C.ink}>
              adapter
            </text>
            {Array.from({ length: batch }).map((_, r) =>
              Array.from({ length: seq }).map((__, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={310 + c * 28}
                  y={80 + r * 34}
                  width={24}
                  height={30}
                  fill={SERIES[1]}
                  opacity={0.7}
                />
              )),
            )}
            <text x={470} y={80 + 4 * 34 + 20} textAnchor="middle" fontSize={FONT} fill={C.ink}>
              {`activations: ${batch} ${batch === 1 ? "row" : "rows"} of tokens`}
            </text>
            <text x={380} y={340} textAnchor="middle" fontSize={FONT} fill={C.muted}>
              A bigger batch or a longer sequence adds more activation blocks.
            </text>
          </svg>
        );
      }}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
