"use client";

import { useCallback, useRef, useState } from "react";
import { SpikeTiming } from "@/components/lab/SpikeTiming";
import { StdpCurve } from "@/components/lab/StdpCurve";
import type { PlayKind } from "@/components/synapse/createSynapseScene";
import { SynapseScene, type SynapseBurst } from "@/components/synapse/SynapseScene";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  DT_LIMIT_MS,
  INITIAL_WEIGHT,
  WEIGHT_MAX,
  WEIGHT_MIN,
  applyPairings,
  formatDt,
  plasticityOutcome,
  receptorCount,
  stdpDelta,
} from "@/lib/stdp";

const PRESETS: Array<{ label: string; dt: number }> = [
  { label: "Pre first, +15", dt: 15 },
  { label: "Post first, \u221215", dt: -15 },
  { label: "Nearly together, +5", dt: 5 },
  { label: "Far apart, +70", dt: 70 },
];

const OUTCOME_TEXT = {
  LTP: "Strengthens (LTP)",
  LTD: "Weakens (LTD)",
  none: "No change",
} as const;

function describeTiming(dt: number): string {
  if (dt > 0) return `The sending neuron fires ${dt} ms before the receiving neuron.`;
  if (dt < 0) return `The receiving neuron fires ${Math.abs(dt)} ms before the sending neuron.`;
  return "Both neurons fire at the same moment. This model gives no change at exactly 0 ms.";
}

function signed(value: number): string {
  return `${value > 0 ? "+" : value < 0 ? "\u2212" : ""}${Math.abs(value).toFixed(3)}`;
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="px-1 py-4 sm:px-6 sm:first:pl-0">
      <p className="eyebrow">{label}</p>
      <p className="mt-1 font-display text-[40px] leading-none tracking-[-0.02em]">{value}</p>
      <p className="mt-1.5 text-[13.5px] leading-snug text-graphite">{detail}</p>
    </div>
  );
}

export function StdpLab() {
  const [dt, setDt] = useState(15);
  const [weight, setWeight] = useState(INITIAL_WEIGHT);
  const [pairings, setPairings] = useState(0);
  const [burst, setBurst] = useState<SynapseBurst | null>(null);
  const counter = useRef(0);

  const delta = stdpDelta(dt);
  const outcome = plasticityOutcome(dt);
  const kind: PlayKind = dt >= 0 ? "pre-first" : "post-first";
  const atLimit =
    (delta > 0 && weight >= WEIGHT_MAX) || (delta < 0 && weight <= WEIGHT_MIN);

  const apply = useCallback(
    (count: number) => {
      counter.current += 1;
      setWeight((current) => applyPairings(current, dt, count));
      setPairings((current) => current + count);
      setBurst({ id: counter.current, kind });
    },
    [dt, kind],
  );

  const reset = useCallback(() => {
    setWeight(INITIAL_WEIGHT);
    setPairings(0);
    setBurst(null);
  }, []);

  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-24 pb-16 sm:px-6 lg:px-10">
      <p className="eyebrow">Lab 01</p>
      <h1 className="mt-2 font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.92] tracking-[-0.03em]">
        The plasticity <span className="italic">lab.</span>
      </h1>
      <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-ink-2">
        Choose how far apart two spikes are, then apply them to the synapse. Watch the weight, the
        receptors and the curve respond.
      </p>

      <div className="rule mt-6" aria-hidden="true" />
      <div className="grid sm:grid-cols-3 sm:divide-x sm:divide-rule" aria-live="polite">
        <Metric
          label="Synaptic weight"
          value={weight.toFixed(2)}
          detail={
            atLimit
              ? `At the ${delta > 0 ? "maximum" : "minimum"} weight, so more pairings change nothing.`
              : `${receptorCount(weight)} AMPA receptors shown.`
          }
        />
        <Metric label="Change per pairing" value={signed(delta)} detail={OUTCOME_TEXT[outcome]} />
        <Metric label="Pairings applied" value={String(pairings)} detail="Each one repeats the chosen timing." />
      </div>
      <div className="rule" aria-hidden="true" />

      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-14">
        <section aria-labelledby="timing-heading" className="lg:sticky lg:top-24">
          <p className="eyebrow">Controls</p>
          <h2 id="timing-heading" className="mt-1 font-display text-[30px] leading-none">
            Spike timing
          </h2>
          <div className="rule mt-3" aria-hidden="true" />

          <div className="py-4">
            <div className="flex items-end justify-between gap-3">
              <label htmlFor="dt-range" className="text-[15px]">
                Time between the spikes
              </label>
              <span className="font-mono text-[14px] tabular-nums">{formatDt(dt)}</span>
            </div>
            <input
              id="dt-range"
              className="mt-2.5"
              type="range"
              min={-DT_LIMIT_MS}
              max={DT_LIMIT_MS}
              step={1}
              value={dt}
              aria-valuetext={`${formatDt(dt)}. ${describeTiming(dt)}`}
              onChange={(event) => setDt(Number(event.target.value))}
            />
            <div
              className="mt-0.5 flex justify-between font-mono text-[10px] text-faint tabular-nums"
              aria-hidden="true"
            >
              <span>{"\u2212"}80</span>
              <span>0</span>
              <span>+80</span>
            </div>
            <p className="mt-2 text-[13.5px] leading-snug text-graphite">{describeTiming(dt)}</p>
          </div>

          <div role="group" aria-label="Timing presets">
            <p className="eyebrow">Presets</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((preset) => {
                const active = preset.dt === dt;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={active}
                    className={cn(
                      "px-2.5 py-1.5 text-[14px]",
                      active ? "sketch bg-ink text-paper" : "sketch sketch-quiet text-ink-2 hover:text-ink",
                    )}
                    onClick={() => setDt(preset.dt)}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={() => apply(1)}>Apply 1 pairing</Button>
            <Button variant="outline" onClick={() => apply(10)}>
              Apply 10 pairings
            </Button>
            <Button variant="outline" onClick={reset}>
              Reset
            </Button>
          </div>
          <p className="hand mt-4 text-[20px] leading-tight text-ink-2">
            sending first strengthens, receiving first weakens
          </p>
        </section>

        <div className="min-w-0 space-y-10">
          <figure className="sketch bg-paper-2/40 p-3 sm:p-4">
            <SynapseScene receptors={receptorCount(weight)} burst={burst} className="h-[340px] sm:h-[440px]" />
            <figcaption className="figure-caption mt-3">
              Fig. 2 The synapse after your pairings. More weight shows more AMPA receptors. Schematic,
              not to scale.
            </figcaption>
          </figure>

          <figure>
            <SpikeTiming dt={dt} />
            <figcaption className="figure-caption mt-1">Fig. 3 The two spikes you are applying.</figcaption>
          </figure>

          <figure>
            <StdpCurve marker={dt} />
            <figcaption className="figure-caption mt-1">
              Fig. 4 Change in weight for one pairing. The dot marks your chosen timing.
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
