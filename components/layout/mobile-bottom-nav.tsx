"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Wallet as WalletIcon,
  LogOut,
  RefreshCw,
} from "lucide-react"
import { useWallet } from "@/hooks/use-wallet"
import { useUIStore } from "@/hooks/use-ui-store"
import { BOTTOM_NAV_ITEMS } from "@/lib/navigation"
import { t } from "@/lib/i18n"
import { formatAddress, formatXLM } from "@/lib/calculations"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function MobileBottomNav() {
  const pathname = usePathname()
  const { isConnected, address, balance, network, refreshBalance, disconnect } = useWallet()
  const openWalletConnect = useUIStore((s) => s.openWalletConnect)
  const [walletDialogOpen, setWalletDialogOpen] = useState(false)

  const handleWalletClick = () => {
    if (isConnected) {
      setWalletDialogOpen(true)
    } else {
      // Open the singleton WalletConnectModal mounted in app/layout.tsx
      openWalletConnect()
    }
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 w-full md:hidden z-50 bg-background/95 backdrop-blur-md border-t border-primary/30 flex justify-around items-center py-2"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      {BOTTOM_NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const active = pathname === item.href
        const label = t(item.key)

        return (
          <Link
            key={item.name}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="flex flex-col items-center justify-center flex-1 min-w-0 px-0.5 group min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md py-1"
          >
            <Icon
              className={`h-5 w-5 sm:h-6 sm:w-6 shrink-0 transition-all duration-300 motion-reduce:transition-none ${
                active
                  ? "text-primary glow-cyan scale-110"
                  : "text-muted-foreground group-hover:text-primary scale-100"
              }`}
            />
            <span
              className={`text-[10px] sm:text-xs leading-tight mt-1 truncate max-w-full transition-all duration-300 motion-reduce:transition-none ${
                active
                  ? "text-primary opacity-100"
                  : " group-hover:opacity-100 text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </Link>
        )
      })}

      <button
        type="button"
        aria-label={isConnected ? "Open wallet controls" : "Connect wallet"}
        onClick={handleWalletClick}
        className={`flex flex-col items-center justify-center flex-1 min-w-0 px-0.5 group min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md py-1 ${
          isConnected ? "text-primary" : ""
        }`}
      >
        <WalletIcon
          className={`h-5 w-5 sm:h-6 sm:w-6 shrink-0 transition-all motion-reduce:transition-none ${
            isConnected
              ? "text-primary glow-cyan"
              : "text-muted-foreground group-hover:text-primary"
          }`}
        />
        <span
          className={`text-[10px] sm:text-xs leading-tight mt-1 truncate max-w-full ${
            isConnected
              ? "text-primary"
              : "text-muted-foreground group-hover:text-primary"
          }`}
        >
          Wallet
        </span>
      </button>

      {isConnected && (
        <Dialog open={walletDialogOpen} onOpenChange={setWalletDialogOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Connected Wallet</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div className="rounded-md border border-border p-3 space-y-1">
                <div className="text-xs text-muted-foreground uppercase">{network}</div>
                <div className="font-mono font-semibold break-all">
                  {address ? formatAddress(address) : "Unknown address"}
                </div>
                <div className="font-mono text-primary font-bold">
                  {formatXLM(balance)}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => void refreshBalance()}
                >
                  <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
                  Refresh
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  className="flex-1"
                  onClick={() => {
                    disconnect()
                    setWalletDialogOpen(false)
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                  Disconnect
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </nav>
  )
}
