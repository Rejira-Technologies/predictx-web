import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

const mockDisconnect = vi.fn();
const mockRefreshBalance = vi.fn();
const mockOpenWalletConnect = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("@/hooks/use-wallet", () => ({
  useWallet: () => ({
    isConnected: true,
    address: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
    balance: 250,
    network: "testnet",
    refreshBalance: mockRefreshBalance,
    disconnect: mockDisconnect,
  }),
}));

vi.mock("@/hooks/use-ui-store", () => ({
  useUIStore: (selector: (s: { openWalletConnect: () => void }) => unknown) =>
    selector({ openWalletConnect: mockOpenWalletConnect }),
}));

import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

describe("MobileBottomNav wallet controls (#719)", () => {
  it("opens wallet controls with address and disconnect when connected", () => {
    render(<MobileBottomNav />);
    const walletBtn = screen.getByRole("button", { name: /open wallet controls/i });
    fireEvent.click(walletBtn);

    expect(screen.getByText("Connected Wallet")).toBeInTheDocument();
    const disconnectBtn = screen.getByRole("button", { name: /disconnect/i });
    fireEvent.click(disconnectBtn);
    expect(mockDisconnect).toHaveBeenCalledTimes(1);
  });
});
