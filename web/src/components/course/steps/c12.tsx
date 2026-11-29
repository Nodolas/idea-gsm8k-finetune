/** Step c12's "See it" animation: LoRA trains a thin strip of weights, full fine-tuning trains all. */
import {
  AnimStage,
  C,
  SERIES,
  allEnded,
  ease,
  labLive,
  linePoints,
  lossSeries,
  num,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { LabSummary, LabVariantResult } from "@/lib/api";

const EXAMPLE = {
  lora: { params: 196608, total: 30691328, sps: 1.5, mem: 900, dev: 1.52 },
  full: { params: 30494720, total: 30691328, sps: 2.4, mem: 1850, dev: 1.31 },
};
const MB = 1024 * 1024;
const fmtInt = (n: number) => Math.round(n).toLocaleString("en-US");

interface Side {
  params: number;
  total: number;
  sps: number;
  mem: number;
  dev: number | null;
}

function sideOf(s: LabSummary | null | undefined, fallback: Side): Side {
  if (!s) return fallback;
  return {
    params: s.trainable_params,
    total: s.total_params,
    sps: s.seconds_per_step,
    mem: s.peak_memory_mb,
    dev: s.dev_loss_after,
  };
}

const find = (r: LabVariantResult[] | undefined, name: string) => r?.find((x) => x.name === name);

function Curve({
  x,
  y,
  w,
  h,
  results,
  t,
  grow,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  results: Array<{ label: string; color: string; pts: Array<{ x: number; y: number }> }>;
  t: number;
  grow: boolean;
}) {
  const all = results.flatMap((r) => r.pts);
  const xMax = Math.max(1, ...all.map((p) => p.x));
  const yMin = Math.min(...all.map((p) => p.y)) * 0.95;
  const yMax = Math.max(...all.map((p) => p.y)) * 1.05;
  const shown = grow ? xMax * ease(t) : xMax;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} fill="none" stroke={C.hair} />
      <text x={4} y={14} fontSize={12} fill={C.muted}>
        loss (lower is better)
      </text>
      <text x={w - 4} y={h - 4} fontSize={12} fill={C.muted} textAnchor="end">
        {`training steps, up to ${fmtInt(xMax)}`}
      </text>
      {results.map((r) => {
        const pts = r.pts.filter((p) => p.x <= shown);
        if (pts.length < 2) return null;
        return (
          <polyline
            key={r.label}
            points={linePoints(pts, { w, h, xMax, yMin, yMax, pad: 20 })}
            fill="none"
            stroke={r.color}
            strokeWidth={3}
          />
        );
      })}
    </g>
  );
}

function Grid({
  x,
  y,
  cols,
  rows,
  size,
  lit,
  strip,
  t,
}: {
  x: number;
  y: number;
  cols: number;
  rows: number;
  size: number;
  lit: boolean;
  strip: boolean;
  t: number;
}) {
  const cells = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const order = (c + r * 0.5) / (cols + rows * 0.5);
      const on = span(t, order * 0.6, order * 0.6 + 0.3);
      const inStrip = strip && c === 0;
      const fill = inStrip ? C.accent : lit ? C.ink : C.hair;
      const opacity = inStrip ? 0.3 + 0.7 * on : lit ? 0.25 + 0.55 * on : 0.5;
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={x + c * size}
          y={y + r * size}
          width={size - 2}
          height={size - 2}
          fill={fill}
          opacity={opacity}
        />,
      );
    }
  return <g>{cells}</g>;
}

function Animation({ step, lab, live }: StepAnimProps) {
  void step;
  const lora = find(lab?.results, "lora");
  const full = find(lab?.results, "full");
  const ended = lab !== null && lora?.summary && full?.summary ? true : false;
  const hasLines = (lora?.lines.length ?? 0) > 1 || (full?.lines.length ?? 0) > 1;
  const example = !ended && !hasLines;
  const a = sideOf(lora?.summary, EXAMPLE.lora);
  const b = sideOf(full?.summary, EXAMPLE.full);
  const total = a.total;
  const MBfull = (16 * total) / MB;
  const MBlora = (4 * total + 12 * a.params) / MB;
  const pctTrain = (a.params / total) * 100;
  const lv = labLive(lab);

  const exLine = (k: number) =>
    [0, 1, 2, 3, 4, 5].map((i) => ({ x: i * 20, y: (3 - 1.4 * (1 - Math.exp(-i * 0.6))) * k }));
  const curveOf = (r: LabVariantResult | undefined, k: number) => {
    const s = r ? lossSeries(r).train : [];
    return s.length > 1 ? s : exLine(k);
  };
  const curves = [
    { label: "LoRA", color: C.accent, pts: curveOf(lora, 1) },
    { label: "Every weight", color: SERIES[1], pts: curveOf(full, 0.93) },
  ];

  const facts = (
    <ul className="list-disc pl-5">
      <li>{`Trainable weights: LoRA ${fmtInt(a.params)} (${num(pctTrain, 2)} % of ${fmtInt(total)}), every weight ${fmtInt(b.params)}.`}</li>
      <li>{`Memory kept for training: about ${num(MBlora, 0)} MB with LoRA, ${num(MBfull, 0)} MB with every weight (16 bytes a weight).`}</li>
      <li>{`Seconds per step: ${num(a.sps)} (LoRA) and ${num(b.sps)} (every weight); peak memory ${fmtInt(a.mem)} and ${fmtInt(b.mem)} MB.`}</li>
      <li>{`Dev loss after training: ${num(a.dev)} (LoRA) and ${num(b.dev)} (every weight).`}</li>
    </ul>
  );

  return (
    <AnimStage
      stepId="c12"
      title="LoRA or every weight"
      live={live}
      liveScene={2}
      example={example}
      height={380}
      facts={facts}
      scenes={[
        {
          title: "The big picture",
          caption:
            "Each cell is a weight of the model. Training every weight lights all of them (and each grows a gradient and two optimizer copies); LoRA lights only the thin orange strip.",
        },
        {
          title: "Memory",
          caption:
            "Weights, gradients and Adam's two running averages, stacked per method. Every weight costs about 16 bytes; LoRA pays that only for the adapter.",
        },
        {
          title: "Under the hood",
          caption:
            "The real training loss of both runs, step by step: the orange line is LoRA, the blue line trains every weight.",
        },
        {
          title: "Your numbers",
          caption:
            "The four numbers side by side: trainable weights, seconds per step, peak memory and dev loss after training.",
        },
      ]}
    >
      {({ scene, t }) => (
        <svg viewBox="0 0 640 380" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {scene === 0 ? (
            <g>
              <text x={30} y={28} fontSize={14} fill={C.ink}>
                Every weight: all cells train
              </text>
              <Grid x={30} y={48} cols={16} rows={10} size={18} lit strip={false} t={t} />
              <text x={30} y={265} fontSize={12} fill={C.muted}>
                {`${fmtInt(b.params)} trainable weights, each with gradient + 2 optimizer numbers`}
              </text>
              <text x={340} y={28} fontSize={14} fill={C.accent}>
                LoRA: a thin strip trains
              </text>
              <Grid x={340} y={48} cols={16} rows={10} size={18} lit={false} strip t={t} />
              <text x={340} y={265} fontSize={12} fill={C.accent}>
                {`${fmtInt(a.params)} trainable weights (${num(pctTrain, 2)} %)`}
              </text>
              <text x={30} y={310} fontSize={13} fill={C.ink}>
                The rest of the model stays frozen under LoRA.
              </text>
              <text x={30} y={332} fontSize={13} fill={C.muted}>
                More freedom costs more memory and time.
              </text>
            </g>
          ) : null}
          {scene === 1 ? (
            <g>
              {[
                { name: "Every weight", parts: [4, 4, 8], total: MBfull, accent: false, y: 60 },
                { name: "LoRA", parts: [4, 0.2, 0.4], total: MBlora, accent: true, y: 190 },
              ].map((m) => {
                const scale = 440 / (MBfull * 1.02);
                const labels = ["weights", "gradients", "Adam moments"];
                const bytes = m.accent
                  ? [4 * total, 4 * a.params, 8 * a.params]
                  : [4 * total, 4 * total, 8 * total];
                let cx = 150;
                return (
                  <g key={m.name}>
                    <text x={10} y={m.y + 24} fontSize={14} fill={m.accent ? C.accent : C.ink}>
                      {m.name}
                    </text>
                    {bytes.map((bt, i) => {
                      const wd = (bt / MB) * scale * ease(span(t, i * 0.2, i * 0.2 + 0.4));
                      const el = (
                        <rect
                          key={labels[i]}
                          x={cx}
                          y={m.y}
                          width={Math.max(wd, 0)}
                          height={44}
                          fill={m.accent && i > 0 ? C.accent : SERIES[i === 0 ? 7 : i]}
                          opacity={0.85}
                        />
                      );
                      cx += wd;
                      return el;
                    })}
                    <text x={150} y={m.y + 64} fontSize={12} fill={C.muted}>
                      {`${num(m.total, 0)} MB in total`}
                    </text>
                  </g>
                );
              })}
              {["weights (4 B)", "gradients (4 B)", "Adam moments (8 B)"].map((l, i) => (
                <g key={l}>
                  <rect
                    x={30 + i * 200}
                    y={330}
                    width={14}
                    height={14}
                    fill={SERIES[i === 0 ? 7 : i]}
                  />
                  <text x={50 + i * 200} y={342} fontSize={12} fill={C.ink}>
                    {l}
                  </text>
                </g>
              ))}
            </g>
          ) : null}
          {scene === 2 ? (
            <g>
              <Curve x={20} y={20} w={600} h={280} results={curves} t={t} grow={!live} />
              {curves.map((c, i) => (
                <g key={c.label}>
                  <rect x={30 + i * 180} y={322} width={14} height={14} fill={c.color} />
                  <text x={50 + i * 180} y={334} fontSize={12} fill={C.ink}>
                    {c.label}
                  </text>
                </g>
              ))}
              {live && lv.running ? (
                <text x={30} y={364} fontSize={13} fill={C.accent}>
                  {`Training ${lab?.results.find((r) => r.name === lv.variant)?.label ?? "a variant"}: step ${lv.step} of ${lv.total}, loss ${num(lv.loss)}`}
                </text>
              ) : null}
            </g>
          ) : null}
          {scene === 3 ? (
            <g>
              {[
                { k: "Trainable weights", a: a.params, b: b.params, f: fmtInt },
                { k: "Seconds per step", a: a.sps, b: b.sps, f: (n: number) => num(n) },
                { k: "Peak memory (MB)", a: a.mem, b: b.mem, f: fmtInt },
                { k: "Dev loss after", a: a.dev ?? 0, b: b.dev ?? 0, f: (n: number) => num(n) },
              ].map((row, i) => {
                const mx = Math.max(row.a, row.b, 1e-9);
                const y = 20 + i * 88;
                const p = ease(span(t, i * 0.15, i * 0.15 + 0.4));
                return (
                  <g key={row.k}>
                    <text x={10} y={y + 12} fontSize={13} fill={C.ink}>
                      {row.k}
                    </text>
                    <rect
                      x={10}
                      y={y + 20}
                      width={(row.a / mx) * 380 * p}
                      height={20}
                      fill={C.accent}
                    />
                    <text x={400} y={y + 35} fontSize={12} fill={C.accent}>
                      {`LoRA ${row.f(row.a)}`}
                    </text>
                    <rect
                      x={10}
                      y={y + 44}
                      width={(row.b / mx) * 380 * p}
                      height={20}
                      fill={SERIES[1]}
                    />
                    <text x={400} y={y + 59} fontSize={12} fill={C.muted}>
                      {`Every weight ${row.f(row.b)}`}
                    </text>
                  </g>
                );
              })}
            </g>
          ) : null}
        </svg>
      )}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
  guessReveal: (results, options) => {
    if (!allEnded(results) || options.length < 3) return null;
    const lora = find(results, "lora")?.summary;
    const full = find(results, "full")?.summary;
    if (!lora || !full) return null;
    const ld = lora.dev_loss_after;
    const fd = full.dev_loss_after;
    // 0: full is slower and reaches a lower dev loss; 1: full is faster per step;
    // 2: no real difference in dev loss (the two models end up about equally good).
    const lower = ld !== null && fd !== null && fd < ld - 0.01;
    const same = ld === null || fd === null || Math.abs(ld - fd) <= 0.01;
    let index = 2;
    if (full.seconds_per_step < lora.seconds_per_step) index = 1;
    else if (lower) index = 0;
    else if (!same) index = 2;
    const fit = lower
      ? "and the extra freedom let it fit the data better."
      : same
        ? "but on this small run the extra freedom did not buy a lower dev loss."
        : "and here the extra freedom even ended at a higher dev loss than LoRA.";
    const why =
      `The full fine-tune trained ${fmtInt(full.trainable_params)} weights against ${fmtInt(lora.trainable_params)} ` +
      `for LoRA. It took ${num(full.seconds_per_step)} s per step against ${num(lora.seconds_per_step)} s ` +
      `and peaked at ${fmtInt(full.peak_memory_mb)} MB against ${fmtInt(lora.peak_memory_mb)} MB. ` +
      `Its dev loss after training was ${num(fd)} against ${num(ld)} for LoRA. ` +
      `Every weight needs a gradient and optimizer state, so it costs more time and memory, ` +
      fit;
    return { right: options[index], why };
  },
};
export default stepModule;
