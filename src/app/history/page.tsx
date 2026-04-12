import Link from "next/link"
import { Clock3Icon } from "lucide-react"

import { WorkspaceShell } from "@/components/workspace-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { listDecisionDomains } from "@/lib/clearchoice/profile"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"


export default async function HistoryPage() {
  const user = await requireUser()
  const profile = await requireLifeProfileForUser(user.id)
  const weeklyReviews = profile.updates.filter((update) => update.kind === "REVIEW")
  const manualUpdates = profile.updates.filter((update) => update.kind !== "REVIEW")

  return (
    <WorkspaceShell currentPath="/history" userName={user.name}>
      <div className="space-y-8">
        <header className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
              History
            </div>
            <Link href="/bases">
              <Button variant="outline" className="rounded-full">
                Open bases
              </Button>
            </Link>
          </div>
          <h1 className="max-w-3xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
            Past decisions and model updates.
          </h1>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
            The running record of what the model knew, what it concluded, and what changed.
          </p>
        </header>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">Decision history</CardTitle>
              <CardDescription>Each record stores the analysis and the life snapshot used at the time.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {profile.decisions.length ? (
                profile.decisions.map((decision) => (
                  <Link
                    key={decision.id}
                    href={`/decisions/${decision.id}`}
                    className="block rounded-[1rem] bg-muted/50 px-4 py-4 transition hover:bg-muted"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm text-foreground">{decision.title}</div>
                        <div className="mt-1 text-xs leading-5 text-muted-foreground">
                          {listDecisionDomains(decision.domainTags)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock3Icon className="size-3" />
                        {decision.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {decision.analysis?.summary ?? "Analysis saved."}
                    </p>
                  </Link>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No decisions yet. Evaluate one when you want to test a move against the current model.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">Life updates</CardTitle>
              <CardDescription>
                Confirmed changes that modified the life model over time.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {manualUpdates.length ? (
                manualUpdates.map((update) => (
                  <Link
                    key={update.id}
                    href={`/updates/${update.id}`}
                    className="block rounded-[1rem] bg-muted/50 px-4 py-4 transition hover:bg-muted"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="text-sm text-foreground">{update.parsedSummary}</div>
                      <div className="text-xs text-muted-foreground">
                        {update.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                    <div className="mt-2 text-xs leading-5 text-muted-foreground">{update.rawInput}</div>
                  </Link>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No updates yet. Add one when the shape of your life changes.
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section>
          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                    Weekly reviews
                  </CardTitle>
                  <CardDescription>
                    Structured baseline refreshes for stress, pressure, support, and energy.
                  </CardDescription>
                </div>
                <Link href="/reviews/weekly">
                  <Button variant="outline" className="w-full rounded-full sm:w-auto">
                    Add weekly review
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {weeklyReviews.length ? (
                weeklyReviews.map((review) => (
                  <Link
                    key={review.id}
                    href={`/updates/${review.id}`}
                    className="block rounded-[1rem] bg-muted/50 px-4 py-4 transition hover:bg-muted"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm text-foreground">{review.parsedSummary}</div>
                        <div className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                          Weekly review
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {review.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                    <div className="mt-2 text-xs leading-5 text-muted-foreground">{review.rawInput}</div>
                  </Link>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No weekly reviews yet. Start one to keep the life model fresh between larger changes.
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link href="/decisions/new">
            <Button className="w-full rounded-full sm:w-auto">Evaluate a new decision</Button>
          </Link>
          <Link href="/reviews/weekly">
            <Button variant="outline" className="w-full rounded-full sm:w-auto">
              Weekly review
            </Button>
          </Link>
          <Link href="/updates/new">
            <Button variant="outline" className="w-full rounded-full sm:w-auto">
              Add a life update
            </Button>
          </Link>
        </div>
      </div>
    </WorkspaceShell>
  )
}
