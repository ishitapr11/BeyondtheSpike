import { DEFAULT_STDP, DT_LIMIT_MS, stdpDelta, type StdpParameters } from "@/lib/stdp";

const W = 640;
const H = 330;
const L = 66;
const R = 22;
const T = 28;
const B = 62;

const mono = { fontFamily: "var(--font-mono)", fontSize: 11 } as const;
const hand = { fontFamily: "var(--font-hand)", fontSize: 21 } as const;

function signed(value: number): string {
  return `${value > 0 ? "+" : value < 0 ? "\u2212" : ""}${Math.abs(value).toFixed(3)}`;
}

/**
 * The classic STDP curve: change in synaptic strength against the time between two spikes.
 * Strengthening (LTP) is a solid line and weakening (LTD) is dashed, so the two read without colour.
 */
export function StdpCurve({
  parameters = DEFAULT_STDP,
  marker,
}: {
  parameters?: StdpParameters;
  /** The current time difference in ms. Shown as a dashed line and a dot on the curve. */
  marker?: number;
}) {
  const yMax = Math.max(parameters.aPlus, parameters.aMinus) * 1.25;
  const x = (dt: number) => L + ((dt + DT_LIMIT_MS) / (2 * DT_LIMIT_MS)) * (W - L - R);
  const y = (dw: number) => T + ((yMax - dw) / (2 * yMax)) * (H - T - B);

  const branch = (sign: 1 | -1): string => {
    const parts: string[] = [];
    for (let step = 0; step <= DT_LIMIT_MS; step += 1) {
      const dt = sign * (step === 0 ? 1e-6 : step);
      const command = parts.length === 0 ? "M" : "L";
      parts.push(`${command}${x(dt).toFixed(1)} ${y(stdpDelta(dt, parameters)).toFixed(1)}`);
    }
    return parts.join(" ");
  };

  const ticks = [-80, -40, 0, 40, 80];
  const showMarker = marker !== undefined && marker !== 0;
  const markerX = showMarker ? x(marker) : 0;
  const markerY = showMarker ? y(stdpDelta(marker, parameters)) : 0;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      role="img"
      aria-label="Spike-timing curve. When the sending neuron fires first, the synapse strengthens, most strongly when the spikes are close together. When it fires second, the synapse weakens."
    >
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={x(tick)} y1={T} x2={x(tick)} y2={H - B} className="stroke-rule" strokeWidth={1} />
          <text x={x(tick)} y={H - B + 18} textAnchor="middle" className="fill-graphite" style={mono}>
            {tick > 0 ? `+${tick}` : tick < 0 ? `\u2212${Math.abs(tick)}` : "0"}
          </text>
        </g>
      ))}

      <line x1={L} y1={y(0)} x2={W - R} y2={y(0)} className="stroke-ink" strokeWidth={1.3} />
      <line x1={x(0)} y1={T} x2={x(0)} y2={H - B} className="stroke-ink" strokeWidth={1.3} />

      <text x={L - 8} y={y(parameters.aPlus) + 4} textAnchor="end" className="fill-graphite" style={mono}>
        {signed(parameters.aPlus)}
      </text>
      <text x={L - 8} y={y(0) + 4} textAnchor="end" className="fill-graphite" style={mono}>
        0
      </text>
      <text x={L - 8} y={y(-parameters.aMinus) + 4} textAnchor="end" className="fill-graphite" style={mono}>
        {signed(-parameters.aMinus)}
      </text>

      <path d={branch(-1)} fill="none" className="stroke-ltd" strokeWidth={2.6} strokeDasharray="7 5" strokeLinecap="round" />
      <path d={branch(1)} fill="none" className="stroke-ltp" strokeWidth={2.6} strokeLinecap="round" />

      <text x={x(24)} y={y(parameters.aPlus * 0.82)} className="fill-ltp" style={hand}>
        LTP: strengthens
      </text>
      <text x={x(-24)} y={y(-parameters.aMinus * 0.82)} textAnchor="end" className="fill-ltd" style={hand}>
        LTD: weakens
      </text>

      {showMarker ? (
        <g>
          <line x1={markerX} y1={T} x2={markerX} y2={H - B} className="stroke-ink" strokeWidth={1.2} strokeDasharray="2 4" />
          <circle cx={markerX} cy={markerY} r={6} className="fill-ink" />
        </g>
      ) : null}

      <text x={L} y={H - 26} className="fill-graphite" style={mono}>
        {"\u2190 post fires first"}
      </text>
      <text x={W - R} y={H - 26} textAnchor="end" className="fill-graphite" style={mono}>
        {"pre fires first \u2192"}
      </text>
      <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" className="fill-ink-2" style={mono}>
        {"\u0394t = t_post \u2212 t_pre (ms)"}
      </text>
    </svg>
  );
}
