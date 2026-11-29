/** Step c22 "Self-taught reasoning": the model learns from its own correct solutions (AC12.5.14, AC12.5.15). */
import {
  AnimStage,
  C,
  clamp01,
  ease,
  linePoints,
  num,
  pct,
  span,
} from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";

const PROBLEMS = 100;
const SAMPLES = 4;

function Txt(props: {
  x: number;
  y: number;
  children: React.ReactNode;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  size?: number;
  weight?: number;
  opacity?: number;
}) {
  return (
    <text
      x={props.x}
      y={props.y}
      fill={props.fill ?? C.ink}
      textAnchor={props.anchor ?? "start"}
      fontSize={props.size ?? 12}
      fontWeight={props.weight}
      opacity={props.opacity}
    >
      {props.children}
    </text>
  );
}

/** Dot i (0..99) is "never learned" for a kept count: a fixed scattered order. */
function neverLearned(i: number, kept: number): boolean {
  return (i * 37 + 11) % PROBLEMS >= kept;
}

function Big({ t }: { t: number }) {
  // Three problems; each has four attempts: right (check) or wrong (red cross).
  const outcomes = [
    [false, true, false, true],
    [false, false, true, false],
    [false, false, false, false],
  ];
  const w = span(t, 0.1, 0.55);
  const nb = ease(span(t, 0.55, 0.85));
  return (
    <svg viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <Txt x={20} y={26} weight={600}>
        The model is its own student
      </Txt>
      {outcomes.map((row, p) => (
        <g key={p}>
          <rect x={20} y={50 + p * 90} width={100} height={70} rx={6} fill="none" stroke={C.hair} />
          <Txt x={70} y={90 + p * 90} anchor="middle" size={12}>
            {`Problem ${p + 1}`}
          </Txt>
          {row.map((ok, s) => {
            const show = clamp01((w * 4 - (p * 0.6 + s * 0.4)) * 2);
            const x = 160 + s * 80;
            const y = 55 + p * 90;
            return (
              <g key={s} opacity={show}>
                <rect x={x} y={y} width={66} height={60} rx={6} fill={C.panel} stroke={C.hair} />
                <Txt x={x + 33} y={y + 24} anchor="middle" fill={C.muted} size={11}>
                  {`try ${s + 1}`}
                </Txt>
                <Txt x={x + 33} y={y + 48} anchor="middle" fill={ok ? C.ok : C.danger} size={20}>
                  {ok ? "✓" : "✗"}
                </Txt>
                {!ok ? (
                  <line
                    x1={x + 4}
                    y1={y + 56}
                    x2={x + 62}
                    y2={y + 4}
                    stroke={C.danger}
                    strokeWidth={2}
                    opacity={0.5}
                  />
                ) : null}
              </g>
            );
          })}
        </g>
      ))}
      <Txt x={240} y={338} fill={C.muted} anchor="middle" size={12}>
        A checker crosses out wrong final answers
      </Txt>
      <g opacity={nb}>
        <rect
          x={500}
          y={80}
          width={120}
          height={150}
          rx={8}
          fill={C.panel}
          stroke={C.accent}
          strokeWidth={2}
        />
        <Txt x={560} y={106} anchor="middle" fill={C.accent} weight={600}>
          Notebook
        </Txt>
        <Txt x={560} y={134} anchor="middle" size={11}>
          only right
        </Txt>
        <Txt x={560} y={150} anchor="middle" size={11}>
          solutions
        </Txt>
        <Txt x={560} y={190} anchor="middle" fill={C.ok} size={20}>
          ✓ ✓ ✓
        </Txt>
        <Txt x={560} y={252} anchor="middle" fill={C.accent} size={12}>
          the model studies it
        </Txt>
        <Txt x={560} y={270} anchor="middle" fill={C.muted} size={11}>
          Problem 3 is missing
        </Txt>
      </g>
      <line x1={470} y1={155} x2={470 + 24 * nb} y2={155} stroke={C.accent} strokeWidth={2} />
    </svg>
  );
}

function Funnel({ t, kept }: { t: number; kept: number }) {
  const dots = ease(span(t, 0, 0.35));
  const filter = ease(span(t, 0.35, 0.7));
  const sorted = ease(span(t, 0.7, 1));
  const lost = PROBLEMS - kept;
  return (
    <svg viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <Txt x={20} y={24} weight={600}>
        {`${PROBLEMS} problems × ${SAMPLES} samples = ${PROBLEMS * SAMPLES} solutions`}
      </Txt>
      {Array.from({ length: PROBLEMS }, (_, i) => {
        const col = i % 20;
        const row = Math.floor(i / 20);
        const never = neverLearned(i, kept);
        const x = 24 + col * 14;
        const y = 44 + row * 14;
        const color = never && filter > 0.5 ? C.accent : filter > 0.5 ? C.ok : C.muted;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={5}
            fill={color}
            opacity={clamp01(dots * 2 - i / PROBLEMS)}
          />
        );
      })}
      <Txt x={24} y={140} fill={C.muted} size={11}>
        each dot is one training problem
      </Txt>
      <g opacity={filter}>
        <rect x={330} y={50} width={120} height={64} rx={6} fill={C.panel} stroke={C.hair} />
        <Txt x={390} y={78} anchor="middle" weight={600}>
          Checker
        </Txt>
        <Txt x={390} y={98} anchor="middle" size={11} fill={C.muted}>
          final number right?
        </Txt>
        <line x1={310} y1={82} x2={330} y2={82} stroke={C.muted} />
        <line x1={450} y1={82} x2={480} y2={82} stroke={C.muted} />
      </g>
      <g opacity={sorted}>
        <rect
          x={480}
          y={50}
          width={140}
          height={64}
          rx={6}
          fill={C.panel}
          stroke={C.accent}
          strokeWidth={2}
        />
        <Txt x={550} y={76} anchor="middle" fill={C.accent} weight={600}>
          {`Kept: ${kept}`}
        </Txt>
        <Txt x={550} y={98} anchor="middle" size={11}>
          training set
        </Txt>
      </g>
      <g opacity={sorted}>
        <rect x={24} y={170} width={14} height={14} rx={7} fill={C.ok} />
        <Txt x={46} y={182} size={12}>
          {`${kept} problems solved at least once: kept`}
        </Txt>
        <circle cx={31} cy={208} r={7} fill={C.accent} />
        <Txt x={46} y={213} fill={C.accent} size={12} weight={600}>
          {`${lost} problems never solved: never learned`}
        </Txt>
        <Txt x={24} y={250} fill={C.muted} size={12}>
          The set holds at most one right solution per problem.
        </Txt>
        <Txt x={24} y={270} fill={C.muted} size={12}>
          What the model never solves cannot get into its own notebook.
        </Txt>
      </g>
    </svg>
  );
}

function Tune({ t, kept }: { t: number; kept: number }) {
  const pts = Array.from({ length: 21 }, (_, i) => ({
    x: i,
    y: 1.1 * Math.exp(-i / 6) + 0.35,
  }));
  const shown = Math.max(2, Math.round(pts.length * ease(span(t, 0.1, 0.95))));
  const poly = linePoints(pts.slice(0, shown), {
    w: 300,
    h: 200,
    xMax: 20,
    yMin: 0.2,
    yMax: 1.5,
    pad: 12,
  });
  const batch = Math.floor(span(t, 0, 1) * 5);
  return (
    <svg viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <Txt x={20} y={26} weight={600}>
        {`Fine-tune on the ${Math.min(kept, 100)} kept solutions`}
      </Txt>
      {[0, 1, 2, 3, 4].map((b) => (
        <g key={b} opacity={b <= batch ? 1 : 0.35}>
          <rect
            x={24}
            y={50 + b * 40}
            width={140}
            height={30}
            rx={5}
            fill={C.panel}
            stroke={b === batch ? C.accent : C.hair}
            strokeWidth={b === batch ? 2 : 1}
          />
          <Txt x={94} y={70 + b * 40} anchor="middle" size={11}>
            {`batch ${b + 1}: own solutions`}
          </Txt>
        </g>
      ))}
      <line x1={170} y1={150} x2={210} y2={150} stroke={C.accent} strokeWidth={2} />
      <rect
        x={210}
        y={110}
        width={80}
        height={80}
        rx={8}
        fill={C.panel}
        stroke={C.accent}
        strokeWidth={2}
      />
      <Txt x={250} y={146} anchor="middle" fill={C.accent} weight={600}>
        Model
      </Txt>
      <Txt x={250} y={164} anchor="middle" size={11} fill={C.muted}>
        learns its own style
      </Txt>
      <g transform="translate(320 60)">
        <rect x={0} y={0} width={300} height={200} fill="none" stroke={C.hair} />
        <polyline points={poly} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <Txt x={150} y={222} anchor="middle" size={11} fill={C.muted}>
          steps (made-up shape, the real loss is in the run log)
        </Txt>
        <Txt x={-4} y={-8} size={11} fill={C.muted}>
          loss falls
        </Txt>
      </g>
      <Txt x={24} y={300} fill={C.muted} size={12}>
        Same recipe as any fine-tune; only the data differs: it is the model&apos;s own.
      </Txt>
    </svg>
  );
}

function Numbers({
  t,
  kept,
  acc,
  lo,
  hi,
}: {
  t: number;
  kept: number;
  acc: number;
  lo: number;
  hi: number;
}) {
  const g = ease(span(t, 0.05, 0.7));
  const barW = 400;
  const x0 = 180;
  return (
    <svg viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <Txt x={20} y={26} weight={600}>
        Your numbers
      </Txt>
      <Txt x={20} y={80} size={12}>
        Solutions kept
      </Txt>
      <rect x={x0} y={64} width={barW} height={22} fill="none" stroke={C.hair} />
      <rect x={x0} y={64} width={(barW * kept * g) / PROBLEMS} height={22} fill={C.ok} />
      <Txt x={x0 + barW + 8} y={80} size={12}>
        {`${kept} of ${PROBLEMS}`}
      </Txt>
      <Txt x={20} y={160} size={12} fill={C.accent} weight={600}>
        Self-taught accuracy
      </Txt>
      <rect x={x0} y={144} width={barW} height={22} fill="none" stroke={C.hair} />
      <rect x={x0} y={144} width={barW * acc * g} height={22} fill={C.accent} />
      <line
        x1={x0 + barW * lo}
        y1={155}
        x2={x0 + barW * hi}
        y2={155}
        stroke={C.ink}
        strokeWidth={2}
        opacity={g}
      />
      <Txt x={x0 + barW + 8} y={160} size={12}>
        {pct(acc)}
      </Txt>
      <Txt x={x0} y={196} fill={C.muted} size={12}>
        {`95% interval ${pct(lo)} to ${pct(hi)} on 100 dev problems`}
      </Txt>
      <Txt x={20} y={260} size={12} fill={C.muted}>
        In the project&apos;s Qwen3-1.7B run the same recipe scored 76.2 %, 2.8 points under
      </Txt>
      <Txt x={20} y={278} size={12} fill={C.muted}>
        its 79.0 % baseline: sharper style, no new skill.
      </Txt>
    </svg>
  );
}

function Live({
  cot,
  self,
  scored,
  total,
}: {
  cot: string;
  self: string;
  scored: number | null;
  total: number | null;
}) {
  const stages = [
    { name: "cotgen", note: "sample 4 solutions per problem, keep the right ones", state: cot },
    { name: "selfcot", note: "fine-tune on the kept ones, score dev", state: self },
  ];
  return (
    <svg viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <Txt x={20} y={26} weight={600}>
        What is happening now
      </Txt>
      {stages.map((s, i) => {
        const on = s.state === "running";
        return (
          <g key={s.name}>
            <rect
              x={20}
              y={50 + i * 100}
              width={600}
              height={80}
              rx={8}
              fill={C.panel}
              stroke={on ? C.accent : C.hair}
              strokeWidth={on ? 3 : 1}
            />
            <Txt x={36} y={82 + i * 100} weight={600} fill={on ? C.accent : C.ink}>
              {`${s.name}: ${s.state}`}
            </Txt>
            <Txt x={36} y={106 + i * 100} size={12} fill={C.muted}>
              {s.note}
            </Txt>
          </g>
        );
      })}
      {scored !== null && total !== null ? (
        <g>
          <rect x={20} y={260} width={600} height={16} fill="none" stroke={C.hair} />
          <rect
            x={20}
            y={260}
            width={total > 0 ? (600 * scored) / total : 0}
            height={16}
            fill={C.accent}
          />
          <Txt x={20} y={302} size={12}>{`${scored} of ${total} problems scored`}</Txt>
        </g>
      ) : (
        <Txt x={20} y={290} size={12} fill={C.muted}>
          Scoring progress shows here once the run reaches it.
        </Txt>
      )}
    </svg>
  );
}

function Animation({ step, live, status }: StepAnimProps) {
  const cotRun = step.runs.find((r) => r.run === "cotgen");
  const selfRun = step.runs.find((r) => r.run === "selfcot");
  const realKept =
    cotRun?.value !== null && cotRun?.value !== undefined && Number.isFinite(cotRun.value)
      ? Math.round(clamp01(cotRun.value) * PROBLEMS)
      : null;
  const realAcc = selfRun?.accuracy ?? null;
  const example = realKept === null && realAcc === null;
  const kept = realKept ?? 62;
  const acc = realAcc ?? 0.41;
  const lo = selfRun?.interval_low ?? (realAcc === null ? 0.31 : acc);
  const hi = selfRun?.interval_high ?? (realAcc === null ? 0.51 : acc);
  const cotState = cotRun?.state ?? "not-run";
  const selfState = selfRun?.state ?? "not-run";
  const ev = status?.evaluation ?? null;
  const few = kept < 50;

  return (
    <AnimStage
      stepId="c22"
      title="The model learns from its own right answers"
      live={live}
      liveScene={4}
      example={example}
      scenes={[
        {
          title: "The big picture",
          caption:
            "A student solves each problem several times, a checker crosses out the wrong answers, and the right ones go into a notebook the student then studies.",
        },
        {
          title: "The funnel",
          caption: `${PROBLEMS} problems times ${SAMPLES} samples give ${PROBLEMS * SAMPLES} solutions; the checker keeps ${kept} problems. The orange dots never got a right answer, so they are never learned.`,
        },
        {
          title: "Under the hood",
          caption:
            "The kept solutions go into the model in batches, as in any fine-tune, and the loss falls. The data is in the model's own style.",
        },
        {
          title: "Your numbers",
          caption: `Kept ${kept} of ${PROBLEMS}; self-taught accuracy ${pct(acc)} (${pct(lo)} to ${pct(hi)}).`,
        },
        {
          title: "Live",
          caption: `Now: cotgen is ${cotState}, selfcot is ${selfState}.`,
        },
      ]}
      facts={
        <>
          <p>{`Kept solutions: ${kept} of ${PROBLEMS} problems (${kept}%).`}</p>
          <p>{`Self-taught accuracy: ${pct(acc)}, interval ${pct(lo)} to ${pct(hi)}${selfRun?.minutes != null ? `, ${num(selfRun.minutes, 1)} min` : ""}.`}</p>
          {few ? <p>Fewer than 50 kept: too few to train on, run cotgen again.</p> : null}
          {live ? (
            <p>
              {`Live: cotgen ${cotState}, selfcot ${selfState}${ev ? `; ${ev.scored} of ${ev.total} ${ev.split} problems scored` : ""}.`}
            </p>
          ) : null}
        </>
      }
    >
      {({ scene, t }) =>
        scene === 0 ? (
          <Big t={t} />
        ) : scene === 1 ? (
          <Funnel t={t} kept={kept} />
        ) : scene === 2 ? (
          <Tune t={t} kept={kept} />
        ) : scene === 3 ? (
          <Numbers t={t} kept={kept} acc={acc} lo={lo} hi={hi} />
        ) : (
          <Live
            cot={cotState}
            self={selfState}
            scored={ev ? ev.scored : null}
            total={ev ? ev.total : null}
          />
        )
      }
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
