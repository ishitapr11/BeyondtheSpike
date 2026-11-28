import { describe, expect, it } from "vitest";
import {
  DEFAULT_STDP,
  INITIAL_WEIGHT,
  RECEPTOR_MAX,
  RECEPTOR_MIN,
  applyPairings,
  clampWeight,
  formatDt,
  plasticityOutcome,
  receptorCount,
  stdpCurve,
  stdpDelta,
} from "@/lib/stdp";

describe("spike-timing-dependent plasticity", () => {
  it("strengthens the synapse when the sending neuron fires first", () => {
    expect(stdpDelta(10)).toBeGreaterThan(0);
    expect(plasticityOutcome(10)).toBe("LTP");
  });

  it("weakens the synapse when the receiving neuron fires first", () => {
    expect(stdpDelta(-10)).toBeLessThan(0);
    expect(plasticityOutcome(-10)).toBe("LTD");
  });

  it("is undefined at exactly 0 ms, so it changes nothing", () => {
    expect(stdpDelta(0)).toBe(0);
    expect(plasticityOutcome(0)).toBe("none");
  });

  it("reaches the largest change as the spikes get very close", () => {
    expect(stdpDelta(0.001)).toBeCloseTo(DEFAULT_STDP.aPlus, 3);
    expect(stdpDelta(-0.001)).toBeCloseTo(-DEFAULT_STDP.aMinus, 3);
  });

  it("falls off exponentially with the time constant", () => {
    const ratio = stdpDelta(DEFAULT_STDP.tauPlus) / DEFAULT_STDP.aPlus;
    expect(ratio).toBeCloseTo(Math.exp(-1), 10);
    expect(Math.abs(stdpDelta(80))).toBeLessThan(Math.abs(stdpDelta(20)));
  });

  it("returns 0 for values that are not finite", () => {
    expect(stdpDelta(Number.NaN)).toBe(0);
    expect(stdpDelta(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("keeps the weight between 0 and 1 after repeated pairings", () => {
    expect(applyPairings(INITIAL_WEIGHT, 5, 1000)).toBe(1);
    expect(applyPairings(INITIAL_WEIGHT, -5, 1000)).toBe(0);
    expect(clampWeight(1.7)).toBe(1);
    expect(clampWeight(-0.2)).toBe(0);
  });

  it("adds up the change from each pairing", () => {
    const once = applyPairings(0.5, 10, 1);
    const tenTimes = applyPairings(0.5, 10, 10);
    expect(once).toBeCloseTo(0.5 + stdpDelta(10), 10);
    expect(tenTimes).toBeGreaterThan(once);
  });

  it("maps the weight range onto the receptor range", () => {
    expect(receptorCount(0)).toBe(RECEPTOR_MIN);
    expect(receptorCount(1)).toBe(RECEPTOR_MAX);
    expect(receptorCount(0.5)).toBe(8);
  });

  it("builds a curve that is positive on one side and negative on the other", () => {
    const curve = stdpCurve();
    expect(curve[0].dt).toBe(-80);
    expect(curve[curve.length - 1].dt).toBe(80);
    expect(curve.filter((point) => point.dt < 0).every((point) => point.dw < 0)).toBe(true);
    expect(curve.filter((point) => point.dt > 0).every((point) => point.dw > 0)).toBe(true);
  });

  it("formats the time difference with a sign", () => {
    expect(formatDt(15)).toBe("+15 ms");
    expect(formatDt(-15)).toBe("\u221215 ms");
    expect(formatDt(0)).toBe("0 ms");
  });
});
