import Link from "next/link"

import { cn } from "@/lib/utils"
import { appNavItems } from "@/lib/navigation"

type MobileWorkspaceNavProps = {
  currentPath: string
}

export function MobileWorkspaceNav({ currentPath }: MobileWorkspaceNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t ambient-line bg-background/95 px-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-2 backdrop-blur-xl lg:hidden">
      <div className="mx-auto grid max-w-2xl grid-cols-5 gap-1">
        {appNavItems.map((item) => {
          const active =
            currentPath === item.href ||
            currentPath.startsWith(`${item.href}/`) ||
            (item.href === "/dashboard" && currentPath.startsWith("/profile/"))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center transition",
                active
                  ? "bg-primary/12 text-foreground"
                  : "text-muted-foreground hover:bg-card hover:text-foreground",
              )}
            >
              <item.icon className="size-4" />
              <span className="text-[11px] leading-tight">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
