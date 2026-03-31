import Link from "next/link"
import { BellIcon, LockKeyholeIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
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

const appLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/decisions/new", label: "Evaluate" },
  { href: "/history", label: "History" },
  { href: "/settings", label: "Privacy" },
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
  const links = authenticated ? appLinks : publicLinks

  return (
    <header className="sticky top-0 z-50 border-b ambient-line bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <div className="flex items-center gap-8">
          <Link href={authenticated ? "/dashboard" : "/"} className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-primary text-sm font-semibold text-primary-foreground">
              C
            </div>
            <div>
              <div className="text-sm tracking-[0.22em] uppercase text-muted-foreground">
                Private Decision Lab
              </div>
              <div className="text-xl italic tracking-tight text-foreground">ClearChoice</div>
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
          {authenticated ? (
            <>
              <Button variant="ghost" size="icon-sm" className="rounded-full">
                <BellIcon />
              </Button>
              <div className="flex items-center gap-3 rounded-full border ambient-line bg-card px-2.5 py-1.5">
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
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="rounded-full">
                  <LockKeyholeIcon />
                  Create account
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
