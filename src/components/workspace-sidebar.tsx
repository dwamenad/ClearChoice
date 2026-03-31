import Link from "next/link"
import {
  ActivitySquareIcon,
  FileClockIcon,
  FingerprintIcon,
  HistoryIcon,
  Layers3Icon,
  PlusCircleIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

const navItems = [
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
    href: "/history",
    label: "History",
    icon: HistoryIcon,
  },
]

type WorkspaceSidebarProps = {
  currentPath: string
}

export function WorkspaceSidebar({ currentPath }: WorkspaceSidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 border-r ambient-line bg-sidebar/90 px-5 py-6 lg:block">
      <div className="space-y-3 rounded-[1.5rem] border ambient-line bg-card px-5 py-5 surface-shadow">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/16 text-primary">
            <ShieldCheckIcon className="size-5" />
          </div>
          <div>
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Posture</div>
            <div className="text-lg italic text-foreground">Private by default</div>
          </div>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">Decisions are scored against your current state.</p>
      </div>

      <nav className="mt-8 space-y-2">
        {navItems.map((item) => {
          const active = currentPath === item.href || currentPath.startsWith(`${item.href}/`)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block rounded-[1.25rem] border px-4 py-4 transition",
                active
                  ? "border-primary/30 bg-primary/10 text-foreground accent-ring"
                  : "border-transparent bg-transparent text-muted-foreground hover:border-border hover:bg-card hover:text-foreground",
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className="mt-0.5 size-4 shrink-0" />
                <div className="text-sm text-foreground">{item.label}</div>
              </div>
            </Link>
          )
        })}
      </nav>

      <div className="mt-8 rounded-[1.5rem] border ambient-line bg-card px-5 py-5">
        <div className="flex items-center gap-3">
          <FileClockIcon className="size-4 text-primary" />
          <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Flow</div>
        </div>
        <div className="mt-4 space-y-2 text-sm leading-6 text-muted-foreground">
          <p>Model</p>
          <p>Update</p>
          <p>Evaluate</p>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <Link
          href="/settings"
          className={cn(
            "block rounded-[1.25rem] border px-4 py-4 transition",
            currentPath === "/settings" || currentPath.startsWith("/settings/")
              ? "border-primary/30 bg-primary/10 text-foreground accent-ring"
              : "border-transparent bg-transparent text-muted-foreground hover:border-border hover:bg-card hover:text-foreground",
          )}
        >
          <div className="flex items-center gap-3">
            <FingerprintIcon className="size-4 shrink-0" />
            <div className="text-sm text-foreground">Privacy</div>
          </div>
        </Link>
      </div>
    </aside>
  )
}
