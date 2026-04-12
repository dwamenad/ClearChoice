import Link from "next/link"
import { LockKeyholeIcon } from "lucide-react"

import { CommandPaletteTrigger } from "@/components/command-palette"
import { PwaInstallButton } from "@/components/pwa-install-button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { appHeaderLinks } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type AppHeaderProps = {
  currentPath: string
  authenticated?: boolean
  userName?: string | null
}

const publicLinks = [
  { href: "/", label: "Product" },
  { href: "/login", label: "Log in" },
]

function getInitials(name?: string | null) {
  if (!name) return "CC"

  const parts = name.split(" ").filter(Boolean)
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
}

export function AppHeader({
  currentPath,
  authenticated = false,
  userName,
}: AppHeaderProps) {
  const links = authenticated ? appHeaderLinks : publicLinks

  return (
    <header className="sticky top-0 z-50 border-b ambient-line bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <div className="flex min-w-0 items-center gap-4 md:gap-8">
          <Link href={authenticated ? "/dashboard" : "/"} className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-primary text-sm font-semibold text-primary-foreground">
              C
            </div>
            <div className="min-w-0">
              <div className="truncate text-[11px] tracking-[0.2em] uppercase text-muted-foreground md:text-sm">
                Decision layer
              </div>
              <div className="truncate text-lg italic tracking-tight text-foreground md:text-xl">
                ClearChoice
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {links.map((link) => {
              const active = currentPath === link.href || currentPath.startsWith(`${link.href}/`)

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-sm transition-colors",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle className="hidden sm:inline-flex" />
          <PwaInstallButton className="px-2 sm:px-3" />
          {authenticated ? <CommandPaletteTrigger /> : null}
          {authenticated ? (
            <>
              <ThemeToggle className="sm:hidden" />
              <div className="flex items-center gap-2 rounded-full border ambient-line bg-card px-2 py-1.5 md:px-2.5">
                <div className="flex size-8 items-center justify-center rounded-full bg-primary/16 text-xs font-semibold text-primary">
                  {getInitials(userName)}
                </div>
                <div className="hidden text-right md:block">
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                    Secure workspace
                  </div>
                  <div className="text-sm text-foreground">{userName || "Member"}</div>
                </div>
              </div>
            </>
          ) : (
            <>
              <ThemeToggle className="sm:hidden" />
              <Link href="/login" className="hidden sm:block">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="rounded-full px-3 sm:px-4">
                  <LockKeyholeIcon />
                  <span className="hidden sm:inline">Create account</span>
                  <span className="sm:hidden">Sign up</span>
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
