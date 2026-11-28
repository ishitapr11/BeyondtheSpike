import { DT_LIMIT_MS, formatDt } from "@/lib/stdp";

const W = 640;
const H = 150;
const LEFT = 84;
const RIGHT = 24;
const PRE_Y = 40;
const POST_Y = 98;

const mono = { fontFamily: "var(--font-mono)", fontSize: 11 } as const;

/** Two spike rows. The sending (pre) spike is fixed at 0 and the receiving (post) spike moves with dt. */
export function SpikeTiming({ dt }: { dt: number }) {
  const span = DT_LIMIT_MS + 20;
  const x = (time: number) => LEFT + ((time + span) / (2 * span)) * (W - LEFT - RIGHT);
  const preX = x(0);
  const postX = x(dt);

  const spike = (cx: number, baseline: number, label: string) => (
    <g aria-label={label}>
      <line x1={cx} y1={baseline} x2={cx} y2={baseline - 24} className="stroke-ink" strokeWidth={2} />
      <circle cx={cx} cy={baseline - 28} r={4.5} className="fill-ink" />
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      role="img"
      aria-label={`The sending neuron fires at 0 ms. The receiving neuron fires at ${formatDt(dt)}.`}
    >
      <text x={8} y={PRE_Y + 4} className="fill-ink-2" style={mono}>
        pre
      </text>
      <text x={8} y={POST_Y + 4} className="fill-ink-2" style={mono}>
        post
      </text>
      <line x1={LEFT} y1={PRE_Y} x2={W - RIGHT} y2={PRE_Y} className="stroke-rule" strokeWidth={1.5} />
      <line x1={LEFT} y1={POST_Y} x2={W - RIGHT} y2={POST_Y} className="stroke-rule" strokeWidth={1.5} />
      {spike(preX, PRE_Y, "pre spike")}
      {spike(postX, POST_Y, "post spike")}
      {dt !== 0 ? (
        <g>
          <line x1={preX} y1={128} x2={postX} y2={128} className="stroke-ink" strokeWidth={1.3} />
          <line x1={preX} y1={122} x2={preX} y2={134} className="stroke-ink" strokeWidth={1.3} />
          <line x1={postX} y1={122} x2={postX} y2={134} className="stroke-ink" strokeWidth={1.3} />
          <text x={(preX + postX) / 2} y={146} textAnchor="middle" className="fill-ink" style={mono}>
            {`\u0394t = ${formatDt(dt)}`}
          </text>
        </g>
      ) : (
        <text x={preX} y={146} textAnchor="middle" className="fill-ink" style={mono}>
          both spikes at the same moment
        </text>
      )}
    </svg>
  );
}
