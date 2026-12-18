import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const mockWalletState = {
  isConnected: true,
  balance: 120.5,
  balanceStatus: "ok" as "idle" | "loading" | "ok" | "error",
  balanceError: null as string | null,
};

vi.mock("@/hooks/use-wallet", () => ({
  useWallet: () => mockWalletState,
}));

vi.mock("@/hooks/use-progress", () => ({
  useProgress: () => ({
    xp: 100,
    rank: { name: "Rookie", color: "#00f0ff", glowColor: "#00f0ff" },
    nextRank: null,
    progressPercent: 50,
    xpToNextRank: 50,
    activePoolCount: 2,
  }),
}));

import { HudBar } from "@/components/layout/hud-bar";

describe("HudBar wallet balance status (#718)", () => {
  it("renders loading placeholder when loading initial zero balance", () => {
    mockWalletState.balance = 0;
    mockWalletState.balanceStatus = "loading";
    mockWalletState.balanceError = null;
    const html = renderToStaticMarkup(<HudBar />);
    expect(html).toContain("Loading wallet balance");
    expect(html).not.toContain("0.00 XLM");
  });

  it("renders stale warning affordance with balanceError on lookup error", () => {
    mockWalletState.balance = 120.5;
    mockWalletState.balanceStatus = "error";
    mockWalletState.balanceError = "Horizon unreachable";
    const html = renderToStaticMarkup(<HudBar />);
    expect(html).toContain("Horizon unreachable");
    expect(html).toContain("(stale)");
  });
});
