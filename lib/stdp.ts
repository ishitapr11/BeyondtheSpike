/**
 * Pair-based spike-timing-dependent plasticity (STDP).
 *
 * dt = t_post - t_pre, in ms.
 *   dt > 0  (sending neuron fires first)   -> strengthening, LTP:  dw = +A+ * exp(-dt / tau+)
 *   dt < 0  (receiving neuron fires first) -> weakening,    LTD:  dw = -A- * exp( dt / tau-)
 *
 * The weight is a number between 0 and 1. The values below are illustrative, in the range used in
 * modelling papers. They are not fitted to any particular synapse.
 */

export interface StdpParameters {
  /** Largest strengthening for one spike pairing, as a fraction of the weight range. */
  aPlus: number;
  /** Largest weakening for one spike pairing, as a fraction of the weight range. */
  aMinus: number;
  /** Time constant of the strengthening side, in ms. */
  tauPlus: number;
  /** Time constant of the weakening side, in ms. */
  tauMinus: number;
}

export const DEFAULT_STDP: StdpParameters = {
  aPlus: 0.05,
  aMinus: 0.055,
  tauPlus: 20,
  tauMinus: 20,
};

export const WEIGHT_MIN = 0;
export const WEIGHT_MAX = 1;
export const INITIAL_WEIGHT = 0.5;
export const DT_LIMIT_MS = 80;

/** The 3D scene shows this many AMPA receptors at the weakest and strongest weight. */
export const RECEPTOR_MIN = 2;
export const RECEPTOR_MAX = 14;

export type PlasticityOutcome = "LTP" | "LTD" | "none";

export interface CurvePoint {
  dt: number;
  dw: number;
}

export function clampWeight(weight: number): number {
  return Math.min(WEIGHT_MAX, Math.max(WEIGHT_MIN, weight));
}

/** Change in weight for one pairing. The rule is not defined at exactly 0 ms, so it returns 0 there. */
export function stdpDelta(dt: number, parameters: StdpParameters = DEFAULT_STDP): number {
  if (!Number.isFinite(dt) || dt === 0) return 0;
  if (dt > 0) return parameters.aPlus * Math.exp(-dt / parameters.tauPlus);
  return -parameters.aMinus * Math.exp(dt / parameters.tauMinus);
}

export function plasticityOutcome(dt: number, parameters: StdpParameters = DEFAULT_STDP): PlasticityOutcome {
  const delta = stdpDelta(dt, parameters);
  if (delta > 0) return "LTP";
  if (delta < 0) return "LTD";
  return "none";
}

/** Applies the same pairing `count` times. The weight is held between 0 and 1 after every step. */
export function applyPairings(
  weight: number,
  dt: number,
  count: number,
  parameters: StdpParameters = DEFAULT_STDP,
): number {
  const delta = stdpDelta(dt, parameters);
  let current = clampWeight(weight);
  for (let index = 0; index < count; index += 1) {
    current = clampWeight(current + delta);
  }
  return current;
}

/** Teaching map from weight to the number of AMPA receptors drawn in the 3D scene. */
export function receptorCount(weight: number): number {
  return Math.round(RECEPTOR_MIN + (RECEPTOR_MAX - RECEPTOR_MIN) * clampWeight(weight));
}

export function stdpCurve(
  parameters: StdpParameters = DEFAULT_STDP,
  range: number = DT_LIMIT_MS,
  step: number = 1,
): CurvePoint[] {
  const points: CurvePoint[] = [];
  for (let dt = -range; dt <= range; dt += step) {
    points.push({ dt, dw: stdpDelta(dt, parameters) });
  }
  return points;
}

export function formatDt(dt: number): string {
  if (dt === 0) return "0 ms";
  return `${dt > 0 ? "+" : "\u2212"}${Math.abs(dt)} ms`;
}
