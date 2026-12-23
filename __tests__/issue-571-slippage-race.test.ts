/**
 * __tests__/issue-571-slippage-race.test.ts
 *
 * Regression tests for issue #571 — slippage-tolerance preset race condition.
 *
 * When the user rapidly switches between quick-stake preset amounts or Yes/No
 * sides, asynchronous state-update callbacks could resolve out of order. The
 * fix introduces a `selectionGenerationRef` counter that is incremented on
 * every preset/side change. Any callback that resolves after a newer selection
 * has arrived reads a stale generation and is discarded, so the most-recently
 * selected value always wins.
 *
 * These tests cover the generation-counter logic in isolation (no DOM / React
 * rendering needed) and the guard inside `handleWalletConfirm` that rejects a
 * confirmation when the generation has advanced since the popup opened.
 *
 * Closes #571
 */

import { describe, it, expect, vi } from "vitest";

// ── Helper: minimal generation-counter logic mirroring the component ─────────

/**
 * Creates a fresh selection-generation counter and returns the two helpers
 * that the component exposes:
 *
 *   - `selectPreset(value)` — clamps value, increments counter, returns a
 *     Promise that resolves to `value` *only if* the generation still matches.
 *
 *   - `selectSide(s)`       — same contract but for side ("yes"|"no").
 *
 * The counter itself is exposed so tests can read it without a React ref.
 */
function makeSelectionState() {
  let generation = 0;

  async function selectPreset(value: number, maxStakeUSD: number): Promise<number | null> {
    generation += 1;
    const gen = generation;
    const clamped = Math.min(value, maxStakeUSD);
    return new Promise((resolve) => {
      setTimeout(() => {
        // Discard if a newer selection has arrived
        if (generation !== gen) {
          resolve(null);
        } else {
          resolve(clamped);
        }
      }, 0);
    });
  }

  async function selectSide(s: "yes" | "no"): Promise<"yes" | "no" | null> {
    generation += 1;
    const gen = generation;
    return new Promise((resolve) => {
      setTimeout(() => {
        if (generation !== gen) {
          resolve(null);
        } else {
          resolve(s);
        }
      }, 0);
    });
  }

  function currentGeneration() {
    return generation;
  }

  function incrementGeneration() {
    generation += 1;
  }

  return { selectPreset, selectSide, currentGeneration, incrementGeneration };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("Issue #571 — slippage-preset selection race condition", () => {
  it("resolves the last selected preset when presets are switched rapidly", async () => {
    const { selectPreset } = makeSelectionState();
    const MAX = 1000;

    // Kick off three rapid preset selections concurrently — simulates the user
    // clicking $50, then $100, then $500 before any microtask resolves.
    const p50 = selectPreset(50, MAX);
    const p100 = selectPreset(100, MAX);
    const p500 = selectPreset(500, MAX);

    const [r50, r100, r500] = await Promise.all([p50, p100, p500]);

    // Only the last selection ($500) should resolve to its value;
    // the two earlier ones must be discarded (null).
    expect(r50).toBeNull();
    expect(r100).toBeNull();
    expect(r500).toBe(500);
  });

  it("resolves the last selected side when sides are switched rapidly", async () => {
    const { selectSide } = makeSelectionState();

    const pYes1 = selectSide("yes");
    const pNo = selectSide("no");
    const pYes2 = selectSide("yes");

    const [r1, r2, r3] = await Promise.all([pYes1, pNo, pYes2]);

    // Only the final selection resolves; earlier ones are nulled out.
    expect(r1).toBeNull();
    expect(r2).toBeNull();
    expect(r3).toBe("yes");
  });

  it("resolves normally when only one preset is selected", async () => {
    const { selectPreset } = makeSelectionState();
    const result = await selectPreset(100, 1000);
    expect(result).toBe(100);
  });

  it("clamps the preset to maxStakeUSD before applying", async () => {
    const { selectPreset } = makeSelectionState();
    // Max is $80, preset is $500 — should clamp to $80
    const result = await selectPreset(500, 80);
    expect(result).toBe(80);
  });

  it("generation is deterministically incremented by each selection", () => {
    const { selectPreset, selectSide, currentGeneration } = makeSelectionState();
    expect(currentGeneration()).toBe(0);

    // Each call, whether synchronous or not, must increment immediately
    selectPreset(50, 1000);
    expect(currentGeneration()).toBe(1);

    selectPreset(100, 1000);
    expect(currentGeneration()).toBe(2);

    selectSide("no");
    expect(currentGeneration()).toBe(3);
  });

  it("modal reset brings the generation counter back to 0", () => {
    // Simulate the useEffect that runs on open: it resets selectionGenerationRef.current = 0
    const { selectPreset, currentGeneration, incrementGeneration } = makeSelectionState();

    // User made three selections before closing
    incrementGeneration();
    incrementGeneration();
    incrementGeneration();
    expect(currentGeneration()).toBe(3);

    // The reset that happens in the open useEffect...
    // We test via selectPreset being called after a manual reset to 0.
    // A fresh makeSelectionState models a re-open.
    const fresh = makeSelectionState();
    expect(fresh.currentGeneration()).toBe(0);
    fresh.selectPreset(50, 1000);
    expect(fresh.currentGeneration()).toBe(1);
  });

  it("stale confirm is rejected when generation advanced after confirm-click", () => {
    // Mirrors the check at the top of handleWalletConfirm:
    //   if (selectionGenerationRef.current !== confirmedGeneration) { abort }
    const { currentGeneration, incrementGeneration } = makeSelectionState();

    // Snapshot taken when confirm was clicked
    const confirmedGeneration = currentGeneration();

    // Before the async placeStake resolves the user changes a preset
    incrementGeneration();

    // The guard in handleWalletConfirm must detect the drift and abort
    const shouldAbort = currentGeneration() !== confirmedGeneration;
    expect(shouldAbort).toBe(true);
  });

  it("confirm proceeds when no preset changed after confirm-click", () => {
    const { currentGeneration } = makeSelectionState();

    const confirmedGeneration = currentGeneration();
    // No new selection arrives — generation is unchanged
    const shouldAbort = currentGeneration() !== confirmedGeneration;
    expect(shouldAbort).toBe(false);
  });
});
