import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("@/hooks/use-wallet", () => ({
  useWallet: () => ({
    isConnected: false,
    address: "",
    balance: 0,
    network: "testnet",
    refreshBalance: vi.fn(),
    disconnect: vi.fn(),
  }),
}));

vi.mock("@/hooks/use-ui-store", () => ({
  useUIStore: (selector: (s: { openWalletConnect: () => void }) => unknown) =>
    selector({ openWalletConnect: vi.fn() }),
}));

import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

describe("MobileBottomNav 320px shrink behavior (#720)", () => {
  it("applies min-w-0 and compact labels to every flex-1 item", () => {
    const html = renderToStaticMarkup(<MobileBottomNav />);
    const minW0Matches = html.match(/flex-1 min-w-0/g) ?? [];
    expect(minW0Matches.length).toBe(6);
    expect(html).toContain("text-[10px]");
  });
});
