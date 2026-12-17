import {
  Home,
  LayoutDashboard,
  Vote,
  HelpCircle,
  Settings,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  name: string
  key: string
  href: string
  icon: LucideIcon
  showBadge?: boolean
  inBottomNav: boolean
}

export const NAV_ITEMS: NavItem[] = [
  {
    name: "Home",
    key: "nav.home",
    href: "/",
    icon: Home,
    inBottomNav: true,
  },
  {
    name: "Dashboard",
    key: "nav.dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    inBottomNav: true,
  },
  {
    name: "Voting",
    key: "nav.voting",
    href: "/voting",
    icon: Vote,
    showBadge: true,
    inBottomNav: true,
  },
  {
    name: "How It Works",
    key: "nav.howItWorks",
    href: "/how-it-works",
    icon: HelpCircle,
    inBottomNav: false,
  },
  {
    name: "Settings",
    key: "nav.settings",
    href: "/settings",
    icon: Settings,
    inBottomNav: true,
  },
]

export const BOTTOM_NAV_ITEMS = NAV_ITEMS.filter((item) => item.inBottomNav)
