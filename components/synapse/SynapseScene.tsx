"use client";

import { useEffect, useRef } from "react";
import {
  createSynapseScene,
  type PlayKind,
  type SynapseSceneApi,
} from "@/components/synapse/createSynapseScene";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

export interface SynapseBurst {
  /** Change this number (or the object) to play the animation again. */
  id: number;
  kind: PlayKind;
}

export function SynapseScene({
  receptors,
  burst,
  className,
}: {
  receptors: number;
  burst: SynapseBurst | null;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SynapseSceneApi | null>(null);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    try {
      const api = createSynapseScene(host, () => reducedRef.current);
      apiRef.current = api;
      return () => {
        api.dispose();
        apiRef.current = null;
      };
    } catch {
      host.textContent = "The 3D view needs WebGL, which this browser does not provide.";
    }
  }, []);

  useEffect(() => {
    apiRef.current?.setReceptors(receptors);
  }, [receptors]);

  useEffect(() => {
    if (burst) apiRef.current?.play(burst.kind);
  }, [burst]);

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label="A 3D cutaway of a synapse. A presynaptic terminal with vesicles releases glutamate across a narrow cleft onto a postsynaptic spine with AMPA and NMDA receptors."
      className={cn("relative overflow-hidden", className)}
    />
  );
}
