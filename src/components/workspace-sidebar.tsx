import Link from "next/link"
import {
  ActivitySquareIcon,
  ArrowRightIcon,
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
    label: "Life model",
    description: "Current stability and context",
    icon: Layers3Icon,
  },
  {
    href: "/updates/new",
    label: "Add update",
    description: "Refresh the model with new facts",
    icon: PlusCircleIcon,
  },
  {
    href: "/decisions/new",
    label: "Evaluate decision",
    description: "Test a choice against your current system",
    icon: ActivitySquareIcon,
  },
  {
    href: "/history",
    label: "History",
    description: "Past analyses and updates",
    icon: HistoryIcon,
  },
  {
    href: "/settings",
    label: "Settings",
    description: "Privacy, control, and deletion",
    icon: FingerprintIcon,
  },
]

type WorkspaceSidebarProps = {
  currentPath: string
}

export function WorkspaceSidebar({ currentPath }: WorkspaceSidebarProps) {
  return (
    <aside className="hidden w-72 shrink-0 border-r ambient-line bg-sidebar/90 px-5 py-6 lg:block">
      <div className="space-y-3 rounded-[1.5rem] border ambient-line bg-card px-5 py-5 surface-shadow">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/16 text-primary">
            <ShieldCheckIcon className="size-5" />
          </div>
          <div>
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
              Model posture
            </div>
            <div className="text-lg italic text-foreground">Private by default</div>
          </div>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          Every decision is evaluated against the current life model, not against a generic template.
        </p>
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
              <div className="flex items-start gap-3">
                <item.icon className="mt-0.5 size-4 shrink-0" />
                <div className="space-y-1.5">
                  <div className="text-sm text-foreground">{item.label}</div>
                  <div className="text-xs leading-5 text-muted-foreground">{item.description}</div>
                </div>
              </div>
            </Link>
          )
        })}
      </nav>

      <div className="mt-8 rounded-[1.5rem] border ambient-line bg-card px-5 py-5">
        <div className="flex items-center gap-3">
          <FileClockIcon className="size-4 text-primary" />
          <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
            Workflow
          </div>
        </div>
        <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
          <p>1. Build the life model.</p>
          <p>2. Add updates when reality changes.</p>
          <p>3. Evaluate decisions using the latest state.</p>
        </div>
        <Link
          href="/decisions/new"
          className="mt-5 inline-flex items-center gap-2 text-sm text-primary transition hover:text-primary/85"
        >
          Run a new evaluation
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    </aside>
  )
}
