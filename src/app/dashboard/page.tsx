import Link from "next/link"
import { ArrowRightIcon, Clock3Icon, PlusCircleIcon } from "lucide-react"

import { DriverList } from "@/components/driver-list"
import { MetricPanel } from "@/components/metric-panel"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  getDomainSummaries,
  getModelConfidence,
  getRecencyState,
  listDecisionDomains,
} from "@/lib/clearchoice/profile"
import { calculateLifeModelScores } from "@/lib/clearchoice/scoring"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const user = await requireUser()
  const profile = await requireLifeProfileForUser(user.id)
  const lifeScores = calculateLifeModelScores(profile)
  const domainSummaries = getDomainSummaries(profile)
  const confidence = getModelConfidence(profile)

  return (
    <WorkspaceShell currentPath="/dashboard" userName={user.name}>
      <div className="space-y-10">
        <header className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-5">
            <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
              Life model dashboard
            </div>
            <h1 className="max-w-4xl text-5xl italic leading-[1.02] tracking-tight text-foreground md:text-6xl">
              Current model of {profile.displayName || user.name || "your life"}.
            </h1>
            <p className="max-w-3xl text-base leading-8 text-muted-foreground">
              This is the current system that future choices will hit. Use it to see where the structure is stable, where it is exposed, and which facts may need refreshing.
            </p>
          </div>
          <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Model confidence
              </div>
              <CardTitle className="text-4xl italic text-foreground">{confidence}</CardTitle>
              <CardDescription className="text-sm leading-6">
                Based on completeness and recency. Stale or missing categories reduce how forcefully future recommendations should be trusted.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${confidence}%` }} />
              </div>
            </CardContent>
          </Card>
        </header>

        <section className="grid gap-5 lg:grid-cols-3">
          <MetricPanel
            label="Life Stability Score"
            value={lifeScores.lifeStabilityScore}
            description="How structurally stable your life currently is across money, work, support, strain, and routine."
            tone={lifeScores.lifeStabilityScore >= 70 ? "good" : lifeScores.lifeStabilityScore >= 50 ? "warn" : "risk"}
          />
          <MetricPanel
            label="Adaptive Capacity Score"
            value={lifeScores.adaptiveCapacityScore}
            description="How much change your current system can absorb before routine, energy, or buffers start to fail."
            tone={lifeScores.adaptiveCapacityScore >= 70 ? "good" : lifeScores.adaptiveCapacityScore >= 50 ? "warn" : "risk"}
          />
          <div className="rounded-[1.5rem] border ambient-line bg-card/80 p-5">
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
              Activity snapshot
            </div>
            <div className="mt-4 grid gap-3">
              <div className="rounded-[1rem] bg-muted/50 px-4 py-3">
                <div className="text-xs text-muted-foreground">Recent updates</div>
                <div className="mt-1 text-2xl italic text-foreground">{profile.updates.length}</div>
              </div>
              <div className="rounded-[1rem] bg-muted/50 px-4 py-3">
                <div className="text-xs text-muted-foreground">Decisions evaluated</div>
                <div className="mt-1 text-2xl italic text-foreground">{profile.decisions.length}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <DriverList title="What is driving stability" drivers={lifeScores.lifeStabilityDrivers} />
          <DriverList title="What is driving adaptive capacity" drivers={lifeScores.adaptiveCapacityDrivers} />
        </section>

        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Domain summaries
              </div>
              <h2 className="mt-2 text-3xl italic text-foreground">Current system by domain</h2>
            </div>
            <Link href="/updates/new">
              <Button variant="outline" className="rounded-full">
                <PlusCircleIcon />
                Add update
              </Button>
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {domainSummaries.map((summary) => {
              const recency = getRecencyState(summary.updatedAt)
              return (
                <Card key={summary.title} className="border-none bg-card/70">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-4">
                      <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                        {summary.title}
                      </div>
                      <div
                        className={`rounded-full px-3 py-1 text-xs ${
                          recency.tone === "good"
                            ? "bg-emerald-500/10 text-emerald-100"
                            : recency.tone === "warn"
                              ? "bg-amber-500/10 text-amber-100"
                              : "bg-rose-500/10 text-rose-100"
                        }`}
                      >
                        {recency.label}
                      </div>
                    </div>
                    <CardTitle className="text-xl italic text-foreground">{summary.status}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-7 text-muted-foreground">
                    {summary.summary}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                    Recent updates
                  </div>
                  <CardTitle className="mt-2 text-3xl italic text-foreground">
                    What changed recently
                  </CardTitle>
                </div>
                <Link href="/updates/new" className="text-sm text-primary transition hover:text-primary/80">
                  Add update
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {profile.updates.length ? (
                profile.updates.slice(0, 5).map((update) => (
                  <div key={update.id} className="rounded-[1rem] bg-muted/50 px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="text-sm text-foreground">{update.parsedSummary}</div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock3Icon className="size-3" />
                        {update.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{update.rawInput}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No updates yet. Add one when something real changes.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                    Recent decisions
                  </div>
                  <CardTitle className="mt-2 text-3xl italic text-foreground">
                    Evaluations run against this model
                  </CardTitle>
                </div>
                <Link href="/decisions/new" className="text-sm text-primary transition hover:text-primary/80">
                  New evaluation
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {profile.decisions.length ? (
                profile.decisions.slice(0, 5).map((decision) => (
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
                      <div className="rounded-full bg-card px-3 py-1 text-xs text-muted-foreground">
                        {decision.analysis?.netAssessment ?? "Analysis saved"}
                      </div>
                    </div>
                    <div className="mt-3 inline-flex items-center gap-2 text-xs text-primary">
                      View detail
                      <ArrowRightIcon className="size-3" />
                    </div>
                  </Link>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No decisions evaluated yet. Run your first one when you are ready.
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </WorkspaceShell>
  )
}
