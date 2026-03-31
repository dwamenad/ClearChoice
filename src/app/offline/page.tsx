import Link from "next/link"

import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"

export default function OfflinePage() {
  return (
    <div className="min-h-screen">
      <AppHeader currentPath="/offline" />
      <main className="mx-auto flex min-h-[calc(100svh-4.5rem)] w-full max-w-3xl items-center px-4 py-10 md:px-8">
        <div className="w-full space-y-6 rounded-[1.5rem] border ambient-line bg-card/80 p-6 surface-shadow md:p-8">
          <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">Offline</div>
          <h1 className="text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-5xl">
            ClearChoice is offline right now.
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            Your app shell is available, but this view needs a connection before it can refresh live
            profile and decision data.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/">
              <Button className="w-full rounded-full sm:w-auto">Retry</Button>
            </Link>
            <Link href="/history">
              <Button variant="outline" className="w-full rounded-full sm:w-auto">
                Open history
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
