import {
  ActivitySquareIcon,
  DatabaseIcon,
  FingerprintIcon,
  HistoryIcon,
  Layers3Icon,
  PlusCircleIcon,
  type LucideIcon,
} from "lucide-react"

export type AppNavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export const appNavItems: AppNavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: Layers3Icon,
  },
  {
    href: "/decisions/new",
    label: "Evaluate",
    icon: ActivitySquareIcon,
  },
  {
    href: "/updates/new",
    label: "Updates",
    icon: PlusCircleIcon,
  },
  {
    href: "/bases",
    label: "Bases",
    icon: DatabaseIcon,
  },
  {
    href: "/history",
    label: "History",
    icon: HistoryIcon,
  },
  {
    href: "/settings",
    label: "Privacy",
    icon: FingerprintIcon,
  },
]

export const appHeaderLinks = appNavItems.filter((item) =>
  ["/dashboard", "/decisions/new", "/history"].includes(item.href),
)
