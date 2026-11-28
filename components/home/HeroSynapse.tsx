"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { PlayKind } from "@/components/synapse/createSynapseScene";
import { SynapseScene, type SynapseBurst } from "@/components/synapse/SynapseScene";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { RECEPTOR_MAX, RECEPTOR_MIN } from "@/lib/stdp";

interface HeroState {
  receptors: number;
  burst: SynapseBurst | null;
}

export function HeroSynapse() {
  const reduced = useReducedMotion();
  const [state, setState] = useState<HeroState>({ receptors: 7, burst: null });
  const counter = useRef(0);

  const fire = useCallback((kind: PlayKind) => {
    counter.current += 1;
    const id = counter.current;
    setState((previous) => ({
      receptors: Math.min(
        RECEPTOR_MAX,
        Math.max(RECEPTOR_MIN, previous.receptors + (kind === "pre-first" ? 3 : -3)),
      ),
      burst: { id, kind },
    }));
  }, []);

  useEffect(() => {
    if (reduced) return;
    const first = window.setTimeout(() => fire("pre-first"), 1500);
    const loop = window.setInterval(() => {
      fire(counter.current % 2 === 0 ? "pre-first" : "post-first");
    }, 7000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(loop);
    };
  }, [reduced, fire]);

  return (
    <figure className="sketch bg-paper-2/40 p-3 sm:p-4">
      <SynapseScene receptors={state.receptors} burst={state.burst} className="h-[360px] sm:h-[480px]" />
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="figure-caption">
          Fig. 1 A synapse in cutaway. Schematic, not to scale. Drag to turn it.
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[12px] text-graphite" aria-live="polite">
            AMPA receptors: {state.receptors}
          </span>
          <Button variant="outline" size="small" onClick={() => fire("pre-first")}>
            Pre fires first (LTP)
          </Button>
          <Button variant="outline" size="small" onClick={() => fire("post-first")}>
            Post fires first (LTD)
          </Button>
        </span>
      </figcaption>
    </figure>
  );
}
