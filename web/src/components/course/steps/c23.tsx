/** Step c23 "Reinforcement learning with GRPO": a group of answers, advantages, no-signal groups, the KL leash. */
import { AnimStage, C, ease, lerp, num, span } from "@/components/course/anim/kit";
import type { StepAnimProps, StepModule } from "@/components/course/anim/types";

const EXAMPLE = { accuracy: 0.55, low: 0.45, high: 0.65, minutes: 12 };
const TOTAL = 100;
const REWARDS = [1, 0, 1, 0];
const MEAN = 0.5;

const pctNum = (v: number) => `${Math.round(v * 100)}`;

/** One attempt: a card with its answer mark and reward. */
function Attempt({
  x,
  y,
  reward,
  highlight,
  opacity = 1,
  label,
}: {
  x: number;
  y: number;
  reward: number;
  highlight: boolean;
  opacity?: number;
  label: string;
}) {
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={110}
        height={64}
        rx={6}
        fill={C.panel}
        stroke={highlight ? C.accent : C.hair}
        strokeWidth={highlight ? 3 : 1}
      />
      <text x={x + 55} y={y + 24} fontSize={12} fill={C.muted} textAnchor="middle">
        {label}
      </text>
      <text
        x={x + 55}
        y={y + 49}
        fontSize={15}
        fill={reward > 0 ? C.ok : C.danger}
        textAnchor="middle"
      >
        {`reward ${reward}`}
      </text>
    </g>
  );
}

function Arrow({
  x,
  y,
  value,
  grow,
  muted = false,
}: {
  x: number;
  y: number;
  value: number;
  grow: number;
  muted?: boolean;
}) {
  const len = Math.abs(value) * 90 * grow;
  const colour = muted ? C.hair : value > 0 ? C.accent : C.muted;
  if (value === 0) {
    return <line x1={x - 22} x2={x + 22} y1={y} y2={y} stroke={C.hair} strokeWidth={4} />;
  }
  const dir = value > 0 ? -1 : 1;
  const tip = y + dir * len;
  return (
    <g>
      <line x1={x} x2={x} y1={y} y2={tip} stroke={colour} strokeWidth={6} />
      <path
        d={`M${x - 10} ${tip - dir * 14} L${x} ${tip} L${x + 10} ${tip - dir * 14} Z`}
        fill={colour}
      />
    </g>
  );
}

function Scene0({ t }: { t: number }) {
  const lean = ease(span(t, 0.55, 0.9));
  return (
    <g>
      <text x={360} y={26} fontSize={13} fill={C.ink} textAnchor="middle">
        One problem, four attempts by the same model
      </text>
      {REWARDS.map((r, i) => {
        const p = ease(span(t, i * 0.1, i * 0.1 + 0.2));
        return (
          <Attempt
            key={i}
            x={50 + i * 160}
            y={lerp(10, 50, p)}
            reward={r}
            label={`attempt ${i + 1}`}
            highlight={r > MEAN && span(t, 0.4, 0.55) > 0}
            opacity={p}
          />
        );
      })}
      {span(t, 0.4, 0.55) > 0 ? (
        <g>
          {[0, 2].map((i) => (
            <text
              key={i}
              x={105 + i * 160}
              y={140}
              fontSize={13}
              fill={C.accent}
              textAnchor="middle"
            >
              better than the average
            </text>
          ))}
          <text x={360} y={176} fontSize={13} fill={C.ink} textAnchor="middle">
            The coach cheers the attempts above the team's average.
          </text>
        </g>
      ) : null}
      <circle
        cx={lerp(360, 265, lean)}
        cy={270}
        r={26}
        fill={C.panel}
        stroke={C.accent}
        strokeWidth={2}
      />
      <text x={lerp(360, 265, lean)} y={275} fontSize={12} fill={C.ink} textAnchor="middle">
        model
      </text>
      <path
        d={`M${lerp(330, 235, lean)} 270 H${lerp(300, 200, lean)}`}
        stroke={C.accent}
        strokeWidth={3}
        opacity={lean}
      />
      <text x={360} y={338} fontSize={12} fill={C.muted} textAnchor="middle">
        The model leans toward the winning attempts. No judge model is needed.
      </text>
    </g>
  );
}

function Scene1({ t }: { t: number }) {
  const meanP = ease(span(t, 0.25, 0.45));
  const advP = ease(span(t, 0.5, 0.85));
  const mean = MEAN;
  return (
    <g>
      {REWARDS.map((r, i) => (
        <g key={i}>
          <Attempt
            x={50 + i * 160}
            y={20}
            reward={r}
            label={`attempt ${i + 1}`}
            highlight={false}
            opacity={ease(span(t, i * 0.05, i * 0.05 + 0.15))}
          />
          {advP > 0 ? (
            <g>
              <Arrow x={105 + i * 160} y={225} value={r - mean} grow={advP} />
              <text
                x={105 + i * 160}
                y={300}
                fontSize={14}
                fill={r > mean ? C.accent : C.muted}
                textAnchor="middle"
              >
                {`${r - mean > 0 ? "+" : "-"}${Math.abs(r - mean).toFixed(1)}`}
              </text>
            </g>
          ) : null}
        </g>
      ))}
      <text x={360} y={125} fontSize={13} fill={C.ink} textAnchor="middle" opacity={meanP}>
        group average = (1 + 0 + 1 + 0) / 4 = 0.5
      </text>
      <text x={360} y={158} fontSize={13} fill={C.accent} textAnchor="middle" opacity={advP}>
        advantage = reward - group average
      </text>
      <text x={360} y={338} fontSize={12} fill={C.muted} textAnchor="middle" opacity={advP}>
        Up arrow (orange): make this answer more likely. Down arrow: less likely.
      </text>
    </g>
  );
}

/** A group of four small dots: reward 1 green, reward 0 red. */
function GroupBox({
  x,
  y,
  rewards,
  silent,
  opacity,
}: {
  x: number;
  y: number;
  rewards: number[];
  silent: boolean;
  opacity: number;
}) {
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={64}
        height={46}
        rx={5}
        fill={C.panel}
        stroke={silent ? C.hair : C.accent}
        strokeWidth={silent ? 1 : 2}
      />
      {rewards.map((r, i) => (
        <circle
          key={i}
          cx={x + 14 + (i % 2) * 36}
          cy={y + 14 + Math.floor(i / 2) * 20}
          r={6}
          fill={silent ? C.hair : r > 0 ? C.ok : C.danger}
        />
      ))}
    </g>
  );
}

/** 24 groups, each answer right with probability `p` (a fixed pseudo-random layout). */
function makeGroups(p: number): number[][] {
  const out: number[][] = [];
  for (let g = 0; g < 24; g++) {
    out.push(
      [0, 1, 2, 3].map((k) => {
        const u = (((g * 4 + k + 1) * 2654435761) % 1000) / 1000;
        return u < p ? 1 : 0;
      }),
    );
  }
  return out;
}

function Scene2({ t, accuracy }: { t: number; accuracy: number }) {
  const groups = makeGroups(accuracy);
  const silentCount = groups.filter((g) => g.every((r) => r === g[0])).length;
  const reveal = ease(span(t, 0.1, 0.6));
  const grey = ease(span(t, 0.55, 0.85));
  return (
    <g>
      <text x={30} y={26} fontSize={13} fill={C.ink}>
        Same reward in the whole group: all advantages are 0
      </text>
      <GroupBox x={30} y={44} rewards={[1, 1, 1, 1]} silent opacity={1} />
      <GroupBox x={110} y={44} rewards={[0, 0, 0, 0]} silent opacity={1} />
      <Arrow x={62} y={125} value={0} grow={1} muted />
      <Arrow x={142} y={125} value={0} grow={1} muted />
      <text x={190} y={80} fontSize={12} fill={C.muted}>
        no signal: nothing to learn from
      </text>
      <text x={30} y={170} fontSize={13} fill={C.ink}>
        {`24 training problems at ${pctNum(accuracy)} % right per answer:`}
      </text>
      {groups.map((g, i) => {
        const silent = g.every((r) => r === g[0]);
        const col = i % 12;
        const row = Math.floor(i / 12);
        const visible = i / groups.length < reveal;
        return (
          <GroupBox
            key={i}
            x={30 + col * 55}
            y={190 + row * 52}
            rewards={g}
            silent={silent && grey > 0.5}
            opacity={visible ? 1 : 0.1}
          />
        );
      })}
      <text x={30} y={322} fontSize={13} fill={C.accent}>
        {`${silentCount} of 24 groups here teach nothing; the orange ones carry the whole update.`}
      </text>
      <text x={30} y={344} fontSize={12} fill={C.muted}>
        The stronger the model, the more groups are all right.
      </text>
    </g>
  );
}

function Scene3({ t }: { t: number }) {
  const out = ease(span(t, 0.1, 0.7));
  const startX = 120;
  const x = lerp(startX, 520, out);
  const tension = out;
  const bandY = 190;
  return (
    <g>
      <text x={360} y={30} fontSize={13} fill={C.ink} textAnchor="middle">
        The KL leash keeps the model near the one it started as
      </text>
      <circle cx={startX} cy={bandY} r={30} fill={C.panel} stroke={C.muted} strokeWidth={2} />
      <text x={startX} y={bandY + 5} fontSize={12} fill={C.ink} textAnchor="middle">
        start
      </text>
      <path
        d={`M${startX + 30} ${bandY} Q${(startX + x) / 2} ${bandY - 40 * (1 - tension)} ${x - 30} ${bandY}`}
        stroke={C.accent}
        strokeWidth={lerp(8, 2, tension)}
        fill="none"
      />
      <circle cx={x} cy={bandY} r={30} fill={C.panel} stroke={C.accent} strokeWidth={3} />
      <text x={x} y={bandY + 5} fontSize={12} fill={C.ink} textAnchor="middle">
        model now
      </text>
      <text x={(startX + x) / 2} y={bandY - 55} fontSize={13} fill={C.accent} textAnchor="middle">
        KL: the further it goes, the harder the pull back
      </text>
      <text x={360} y={290} fontSize={12} fill={C.ink} textAnchor="middle">
        Reward pushes the model out; the leash pulls it back.
      </text>
      <text x={360} y={314} fontSize={12} fill={C.muted} textAnchor="middle">
        In the project's long run the KL stayed about 0.005: a short leash, a small move.
      </text>
    </g>
  );
}

interface Numbers {
  accuracy: number;
  low: number;
  high: number;
  minutes: number | null;
}

function Scene4({
  t,
  n,
  live,
  stateText,
  scored,
  total,
}: {
  t: number;
  n: Numbers;
  live: boolean;
  stateText: string;
  scored: number;
  total: number;
}) {
  const barX = 60;
  const barW = 600;
  const bx = (v: number) => barX + v * barW;
  const band = ease(span(t, 0.2, 0.7));
  const frac = Math.min(1, scored / Math.max(1, total));
  return (
    <g>
      {live ? (
        <g>
          <text x={barX} y={60} fontSize={16} fill={C.accent}>
            {stateText}
          </text>
          <rect x={barX} y={90} width={barW} height={22} rx={4} fill={C.grid} />
          <rect x={barX} y={90} width={barW * frac} height={22} rx={4} fill={C.accent} />
          <text x={barX} y={150} fontSize={12} fill={C.ink}>
            Training is 20 steps of 4 answers; then 100 dev problems are scored.
          </text>
          <text x={barX} y={174} fontSize={12} fill={C.muted}>
            The accuracy appears when all problems are scored.
          </text>
        </g>
      ) : (
        <g>
          <text x={barX} y={60} fontSize={34} fill={C.ink}>
            {`${pctNum(n.accuracy)} %`}
          </text>
          <line x1={barX} x2={barX + barW} y1={150} y2={150} stroke={C.hair} strokeWidth={2} />
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <text key={v} x={bx(v)} y={188} fontSize={11} fill={C.muted} textAnchor="middle">
              {`${v * 100}`}
            </text>
          ))}
          <rect
            x={bx(n.low)}
            y={136}
            width={(bx(n.high) - bx(n.low)) * band}
            height={28}
            fill={C.accent}
            opacity={0.45}
          />
          <circle cx={bx(n.accuracy)} cy={150} r={7} fill={C.ink} />
          <text
            x={bx(n.low)}
            y={126}
            fontSize={12}
            fill={C.accent}
            textAnchor="middle"
            opacity={band}
          >
            {pctNum(n.low)}
          </text>
          <text
            x={bx(n.high)}
            y={126}
            fontSize={12}
            fill={C.accent}
            textAnchor="middle"
            opacity={band}
          >
            {pctNum(n.high)}
          </text>
          <text x={barX} y={226} fontSize={12} fill={C.accent} opacity={band}>
            {`95 % interval: ${pctNum(n.low)} to ${pctNum(n.high)} on ${TOTAL} dev problems`}
          </text>
          <text x={barX} y={248} fontSize={12} fill={C.ink} opacity={band}>
            20 steps teach little: compare this with the base model's interval, they overlap.
          </text>
          <text x={barX} y={290} fontSize={12} fill={C.muted}>
            {n.minutes !== null
              ? `Took ${num(n.minutes, 1)} minutes.`
              : "Run time not measured yet."}
          </text>
        </g>
      )}
    </g>
  );
}

function Animation({ step, live, status }: StepAnimProps) {
  const run = step.runs[0];
  const real =
    run !== undefined &&
    run.accuracy !== null &&
    Number.isFinite(run.accuracy) &&
    (run.state === "finished" || run.state === "stopped");
  const n: Numbers = real
    ? {
        accuracy: run.accuracy as number,
        low: run.interval_low ?? Math.max(0, (run.accuracy as number) - 0.1),
        high: run.interval_high ?? Math.min(1, (run.accuracy as number) + 0.1),
        minutes: run.minutes,
      }
    : {
        accuracy: EXAMPLE.accuracy,
        low: EXAMPLE.low,
        high: EXAMPLE.high,
        minutes: EXAMPLE.minutes,
      };
  const ev = status?.evaluation ?? null;
  const scored = ev?.scored ?? 0;
  const total = ev?.total ?? TOTAL;
  const stateWord = run?.state === "queued" ? "queued, waiting for the GPU" : "training with GRPO";
  const stateText = ev ? `Scoring: ${scored} of ${total} problems` : `Run ${stateWord}`;

  return (
    <AnimStage
      stepId="c23"
      title="From a group of answers to a push"
      live={live}
      liveScene={4}
      example={!real && !live}
      height={380}
      scenes={[
        {
          title: "The big picture",
          caption:
            "A coach watches four attempts at one problem and cheers the ones that did better than the team's average. The model leans toward them.",
        },
        {
          title: "Advantages",
          caption:
            "Rewards 1, 0, 1, 0 have the average 0.5. Each answer's advantage is its reward minus that average: +0.5 pushes it up (orange), -0.5 pushes it down.",
        },
        {
          title: "No signal",
          caption:
            "A group that is all right or all wrong has advantage 0 everywhere and teaches nothing. At high accuracy this is most groups.",
          ms: 7000,
        },
        {
          title: "The KL leash",
          caption:
            "A rubber band ties the model to its starting point. The further reward pulls it away, the harder the band pulls back.",
        },
        {
          title: "Your numbers",
          caption: live
            ? "The run is going now: first the 20 training steps, then the dev problems are scored."
            : "The accuracy of the GRPO run on 100 dev problems, with its 95 % interval.",
        },
      ]}
      facts={
        <p>
          {`GRPO run: 20 steps, 4 answers per problem, accuracy ${pctNum(n.accuracy)} % (interval ${pctNum(n.low)} to ${pctNum(n.high)} %), ${n.minutes !== null ? `${num(n.minutes, 1)} minutes` : "run time not measured yet"}. `}
          In the project's full run (601 problems) the score rose 1.8 points to 80.8 %: 26 problems
          newly right, 17 newly wrong, sign test p 0.22, within noise.
        </p>
      }
    >
      {({ scene, t }) => (
        <svg viewBox="0 0 720 380" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {scene === 0 ? <Scene0 t={t} /> : null}
          {scene === 1 ? <Scene1 t={t} /> : null}
          {scene === 2 ? <Scene2 t={t} accuracy={n.accuracy} /> : null}
          {scene === 3 ? <Scene3 t={t} /> : null}
          {scene === 4 ? (
            <Scene4 t={t} n={n} live={live} stateText={stateText} scored={scored} total={total} />
          ) : null}
        </svg>
      )}
    </AnimStage>
  );
}

const stepModule: StepModule = {
  Animation,
};
export default stepModule;
