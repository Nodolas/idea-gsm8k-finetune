/**
 * Step c02's "See it" animation: tokens and the prompt (AC12.5.14, AC12.5.15, AC12.5.18).
 *
 * 1 The big picture: a sentence is cut into chips, the model only sees the pieces.
 * 2 Each chip is a number: its id in the vocabulary.
 * 3 The same contrast text (a year, big numbers, money, a decimal, a long word) cut by each of the
 *   five models, one row per model, the numbers in orange so the different splits jump out.
 * 4 Prompt cost: the problem against the 4-shot prompt, in tokens, per model.
 */
import {
  AnimStage,
  C,
  ease,
  lerp,
  num,
  span,
  type StageContext,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";
import type { CourseArchitecture } from "@/lib/api";

const W = 760;
const H = 440;
const FALLBACK_CONTRAST =
  "In 2024 Mrs. Natalia sold 1,234,567 clips for $18.75 each: unbelievably 3.14159 times more!";
const EXAMPLE_SENTENCE = ["Natalia", " sold", " clips", " to", " 48", " of", " her", " friends"];

/** Fixed made-up models for the case that architectures.json has not been read yet. */
const EXAMPLE_MODELS: Array<{
  name: string;
  mode: "digits" | "groups";
  problem: number;
  prompt: number;
}> = [
  { name: "example-A", mode: "groups", problem: 62, prompt: 540 },
  { name: "example-B", mode: "digits", problem: 58, prompt: 515 },
  { name: "example-C", mode: "digits", problem: 55, prompt: 498 },
  { name: "example-D", mode: "digits", problem: 55, prompt: 498 },
  { name: "example-E", mode: "digits", problem: 55, prompt: 498 },
];

/** An example split of the text (not a real tokenizer): digits one by one or in groups of three. */
export function exampleSplit(text: string, mode: "digits" | "groups"): string[] {
  const digit = mode === "digits" ? "\\d" : "\\d{1,3}";
  const re = new RegExp(`\\s?[A-Za-z]{1,6}|\\s?${digit}|\\s?[^\\sA-Za-z\\d]`, "g");
  return text.match(re) ?? [text];
}

const shown = (token: string) => token.replace(/ /g, "·").replace(/\n/g, "↵");
const chipWidth = (token: string) => Math.max(16, shown(token).length * 6.8 + 8);
const shortName = (id: string) => id.split("/").pop() ?? id;

/** Which tokens overlap the pieces "1,234,567" and "$18.75" of the text (by character offset). */
function highlighted(tokens: string[], text: string): boolean[] {
  const marks = ["1,234,567", "$18.75"].map((piece) => {
    const at = text.indexOf(piece);
    return at < 0 ? null : ([at, at + piece.length] as const);
  });
  let pos = 0;
  return tokens.map((token) => {
    const from = pos;
    const to = pos + token.length;
    pos = to;
    return marks.some((m) => m !== null && from < m[1] && to > m[0]);
  });
}

function layoutChips(tokens: string[], gap: number) {
  const items: Array<{ token: string; at: number }> = [];
  let x = 40;
  for (const token of tokens) {
    items.push({ token, at: x });
    x += chipWidth(token) + gap;
  }
  return { items, end: x };
}

function pseudoId(token: string, vocab: number): number {
  let h = 7;
  for (const ch of token) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  return h % vocab;
}

interface Row {
  name: string;
  tokens: string[];
  real: boolean;
  problem: number | null;
  prompt: number | null;
}

function Chip({
  x,
  y,
  token,
  on,
  alt,
  opacity = 1,
}: {
  x: number;
  y: number;
  token: string;
  on: boolean;
  alt: boolean;
  opacity?: number;
}) {
  const w = chipWidth(token);
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={w}
        height={18}
        rx={3}
        fill={on ? C.accent : alt ? C.grid : C.panel}
        fillOpacity={on ? 0.3 : 1}
        stroke={on ? C.accent : C.muted}
        strokeWidth={on ? 1.5 : 0.8}
      />
      <text x={x + w / 2} y={y + 13} textAnchor="middle" fontSize={11} fill={C.ink}>
        {shown(token)}
      </text>
    </g>
  );
}

/** Scenes 1 and 2: chips of one sentence; `ids` adds the number under each chip. */
function Sentence({
  tokens,
  t,
  ids,
  vocab,
}: {
  tokens: string[];
  t: number;
  ids: boolean;
  vocab: number;
}) {
  const gap = ids ? 8 : lerp(0, 10, ease(span(t, 0.3, 0.8)));
  const { items, end: x } = layoutChips(tokens, gap);
  const cutAt = lerp(40, x, span(t, 0.1, 0.8));
  return (
    <>
      <text x={40} y={60} fontSize={13} fill={C.muted}>
        {ids ? "Every piece is looked up in the vocabulary and becomes a number" : "A sentence"}
      </text>
      <g transform="translate(0,120)">
        {items.map((item, i) => (
          <Chip key={i} x={item.at} y={0} token={item.token} on={false} alt={i % 2 === 1} />
        ))}
        {!ids ? (
          <text x={cutAt} y={-10} fontSize={20} fill={C.accent} aria-hidden="true">
            ✂
          </text>
        ) : null}
        {ids
          ? items.map((item, i) => (
              <g key={i} opacity={span(t, 0.1 + i * 0.07, 0.3 + i * 0.07)}>
                <text
                  x={item.at + chipWidth(item.token) / 2}
                  y={44}
                  textAnchor="middle"
                  fontSize={11}
                  fill={C.muted}
                >
                  ↓
                </text>
                <text
                  x={item.at + chipWidth(item.token) / 2}
                  y={62}
                  textAnchor="middle"
                  fontSize={12}
                  fill={C.accent}
                  fontWeight={600}
                >
                  {pseudoId(item.token, vocab)}
                </text>
              </g>
            ))
          : null}
      </g>
      <text x={40} y={250} fontSize={14} fill={C.ink}>
        {ids
          ? "The model never sees letters: only this list of numbers."
          : "The model only sees these pieces, never the letters."}
      </text>
      {ids ? (
        <text x={40} y={274} fontSize={11} fill={C.muted}>
          Ids shown here are only an illustration of the idea.
        </text>
      ) : null}
    </>
  );
}

function Contrast({ rows, text, t }: { rows: Row[]; text: string; t: number }) {
  const maxW = 560;
  let y = 52;
  const out: React.ReactNode[] = [];
  rows.forEach((row, r) => {
    const marks = highlighted(row.tokens, text);
    const visible = Math.ceil(ease(span(t, 0.05 + r * 0.04, 0.8)) * row.tokens.length);
    let x = 0;
    let line = 0;
    const chips = row.tokens.map((token, i) => {
      const w = chipWidth(token) + 2;
      if (x + w > maxW) {
        x = 0;
        line += 1;
      }
      const at = { x, line };
      x += w;
      return { token, at, i };
    });
    const lines = line + 1;
    out.push(
      <g key={row.name} transform={`translate(0,${y})`}>
        <text x={14} y={13} fontSize={11} fill={r === 0 ? C.ink : C.muted} fontWeight={600}>
          {row.name.length > 16 ? `${row.name.slice(0, 15)}…` : row.name}
        </text>
        <text x={14} y={27} fontSize={11} fill={C.accent}>
          {`${row.tokens.length} tokens`}
        </text>
        {chips.map(({ token, at, i }) =>
          i < visible ? (
            <Chip
              key={i}
              x={136 + at.x}
              y={at.line * 21}
              token={token}
              on={marks[i]}
              alt={i % 2 === 1}
            />
          ) : null,
        )}
      </g>,
    );
    y += Math.max(34, lines * 21) + 10;
  });
  return (
    <>
      <text x={14} y={20} fontSize={12} fill={C.ink}>
        {`“${text}”`}
      </text>
      <text x={14} y={38} fontSize={11} fill={C.muted}>
        One row per model, every chip one token. Orange: the numbers 1,234,567 and $18.75.
      </text>
      {out}
    </>
  );
}

function Cost({ rows, t }: { rows: Row[]; t: number }) {
  const max = Math.max(1, ...rows.map((r) => r.prompt ?? 0));
  const barW = 460;
  const rowH = Math.min(70, 340 / Math.max(1, rows.length));
  return (
    <>
      <text x={14} y={24} fontSize={12} fill={C.ink}>
        Tokens the model reads before it writes the first answer token
      </text>
      <g opacity={0.9}>
        <rect x={500} y={10} width={10} height={10} fill={C.muted} />
        <text x={514} y={20} fontSize={11} fill={C.muted}>
          problem
        </text>
        <rect x={580} y={10} width={10} height={10} fill={C.accent} />
        <text x={594} y={20} fontSize={11} fill={C.accent}>
          4-shot prompt
        </text>
      </g>
      {rows.map((row, i) => {
        const p = row.problem ?? 0;
        const q = row.prompt ?? 0;
        const grow = ease(span(t, 0.05 + i * 0.06, 0.75));
        return (
          <g key={row.name} transform={`translate(0,${50 + i * rowH})`}>
            <text x={14} y={14} fontSize={11} fill={C.ink}>
              {row.name.length > 16 ? `${row.name.slice(0, 15)}…` : row.name}
            </text>
            <rect
              x={150}
              y={2}
              width={Math.max(1, (p / max) * barW * grow)}
              height={15}
              fill={C.muted}
            />
            <text x={156 + (p / max) * barW * grow} y={14} fontSize={11} fill={C.muted}>
              {num(p, 0)}
            </text>
            <rect
              x={150}
              y={22}
              width={Math.max(1, (q / max) * barW * grow)}
              height={15}
              fill={C.accent}
            />
            <text x={156 + (q / max) * barW * grow} y={34} fontSize={11} fill={C.accent}>
              {num(q, 0)}
            </text>
          </g>
        );
      })}
    </>
  );
}

function Animation({ step, live }: StepAnimProps) {
  const models: CourseArchitecture[] = step.architectures?.models ?? [];
  const hasData = models.length > 0;
  const contrastText = step.architectures?.contrast_text ?? FALLBACK_CONTRAST;
  const everyContrast = hasData && models.every((m) => (m.contrast_tokens?.length ?? 0) > 0);

  const rows: Row[] = hasData
    ? models.map((m, i) => ({
        name: shortName(m.id),
        tokens:
          m.contrast_tokens && m.contrast_tokens.length > 0
            ? m.contrast_tokens
            : exampleSplit(contrastText, i === 0 || m.family === "gpt_neox" ? "groups" : "digits"),
        real: Boolean(m.contrast_tokens && m.contrast_tokens.length > 0),
        problem: m.problem_tokens,
        prompt: m.prompt_tokens,
      }))
    : EXAMPLE_MODELS.map((m) => ({
        name: m.name,
        tokens: exampleSplit(contrastText, m.mode),
        real: false,
        problem: m.problem,
        prompt: m.prompt,
      }));

  const firstTokens =
    hasData && models[0].first_tokens.length > 0 ? models[0].first_tokens : EXAMPLE_SENTENCE;
  const sentence = firstTokens.slice(0, 8);
  const vocab = hasData ? models[0].vocab : 50000;

  const first = rows[0];
  const last = rows[rows.length - 1];
  const facts = (
    <>
      <p>
        {hasData
          ? `The contrast text becomes ${first.tokens.length} tokens for ${first.name} and ${last.tokens.length} for ${last.name}. `
          : "Example numbers: the contrast text is cut into a different number of tokens by each tokenizer. "}
        {`The 4-shot prompt costs ${first.prompt} tokens for ${first.name} against ${first.problem} for the problem alone.`}
      </p>
      {hasData && !everyContrast ? (
        <p>Read the model designs again to see each model&apos;s own tokens.</p>
      ) : null}
      {live ? (
        <p>
          {`Live: reading the tokenizers now, ${hasData ? models.length : 0} of 5 models read so far.`}
        </p>
      ) : null}
    </>
  );

  return (
    <AnimStage
      stepId="c02"
      title="Tokens: what the model really reads"
      live={live}
      liveScene={2}
      example={!hasData}
      height={H}
      facts={facts}
      scenes={[
        {
          title: "The big picture",
          caption:
            "A sentence is cut into small pieces called tokens. The model only sees these pieces, not letters or words.",
        },
        {
          title: "Each piece is a number",
          caption:
            "Every token has a number in the model's vocabulary; the model reads that list of numbers.",
        },
        {
          title: "Five tokenizers",
          ms: 8000,
          caption: everyContrast
            ? "The same text cut by each of the five models. Numbers split very differently: some models cut them digit by digit, others in groups."
            : "An example split of the text, not the models' own. Read the model designs again to see each model's own tokens.",
        },
        {
          title: "What the prompt costs",
          caption:
            "The 4-shot prompt holds four solved examples, so it is many times longer than the problem and is read in full every time.",
        },
      ]}
    >
      {({ scene, t }: StageContext) => (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
        >
          {scene === 0 ? <Sentence tokens={sentence} t={t} ids={false} vocab={vocab} /> : null}
          {scene === 1 ? <Sentence tokens={sentence} t={t} ids vocab={vocab} /> : null}
          {scene === 2 ? <Contrast rows={rows} text={contrastText} t={t} /> : null}
          {scene === 3 ? <Cost rows={rows} t={t} /> : null}
        </svg>
      )}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
