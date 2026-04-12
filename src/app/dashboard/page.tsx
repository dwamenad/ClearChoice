import Link from "next/link"
import { ArrowRightIcon, Clock3Icon, PlusCircleIcon } from "lucide-react"

import { DriverList } from "@/components/driver-list"
import { MetricPanel } from "@/components/metric-panel"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  buildBasesHref,
  describeSavedBaseView,
  normalizeBasesState,
} from "@/lib/clearchoice/bases"
import { explainModelConfidence } from "@/lib/clearchoice/confidence"
import { resolveNextBestAction } from "@/lib/clearchoice/next-action"
import {
  domainStepMap,
  getDomainSummaries,
  getLatestWeeklyReview,
  getModelConfidence,
  getRecencyState,
  listDecisionDomains,
} from "@/lib/clearchoice/profile"
import { describeRiskProfile, resolveRiskProfile } from "@/lib/clearchoice/risk-profile"
import { calculateLifeModelScores } from "@/lib/clearchoice/scoring"
import { ModelConfidenceExplainer } from "@/components/model-confidence-explainer"
import { NextBestActionBanner } from "@/components/next-best-action-banner"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"

export default async function DashboardPage() {
  const user = await requireUser()
  const profile = await requireLifeProfileForUser(user.id)
  const lifeScores = calculateLifeModelScores(profile)
  const domainSummaries = getDomainSummaries(profile)
  const confidence = getModelConfidence(profile)
  const riskProfile = describeRiskProfile(profile)
  const riskWeights = resolveRiskProfile(profile)
  const latestWeeklyReview = getLatestWeeklyReview(profile)
  const weeklyReviewState = getRecencyState(latestWeeklyReview?.createdAt ?? null)
  const refreshableDomains = domainSummaries
    .map((summary) => ({
      ...summary,
      recency: getRecencyState(summary.updatedAt),
      step: domainStepMap[summary.title as keyof typeof domainStepMap],
    }))
    .filter((summary) => summary.recency.tone !== "good")

  const confidenceBullets = explainModelConfidence(profile)
  const nextBest = resolveNextBestAction({
    confidence,
    updatesCount: profile.updates.length,
    decisionsCount: profile.decisions.length,
    latestWeeklyReview,
    weeklyReviewState,
    refreshableDomains,
  })

  return (
    <WorkspaceShell currentPath="/dashboard" userName={user.name}>
      <div className="space-y-8 md:space-y-10">
        <NextBestActionBanner action={nextBest} />

        <header className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-8">
          <div className="space-y-5">
            <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">Dashboard</div>
            <h1 className="max-w-4xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
              Current model.
            </h1>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
              A compact view of stability, capacity, and stale areas.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/profile/edit">
                <Button variant="outline" className="w-full rounded-full sm:w-auto">
                  Edit full model
                </Button>
              </Link>
              <Link href="/bases">
                <Button variant="outline" className="w-full rounded-full sm:w-auto">
                  Open bases
                </Button>
              </Link>
              <Link href="/decisions/new">
                <Button className="w-full rounded-full sm:w-auto">
                  Evaluate a decision
                </Button>
              </Link>
            </div>
          </div>
          <div className="space-y-4">
            <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
              <CardHeader>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                  Model confidence
                </div>
                <CardTitle className="text-3xl italic text-foreground md:text-4xl">
                  {confidence}
                </CardTitle>
                <CardDescription className="text-sm leading-6">
                  Recency and completeness.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${confidence}%` }} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none bg-card/70">
              <CardHeader>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                  Active risk profile
                </div>
                <CardTitle className="text-xl italic text-foreground md:text-2xl">
                  {riskProfile.title}
                </CardTitle>
                <CardDescription>{riskProfile.description}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                {[
                  ["Stability", riskWeights.raw.stability],
                  ["Adaptability", riskWeights.raw.capacity],
                  ["Fragility", riskWeights.raw.fragility],
                ].map(([label, raw]) => (
                  <div key={String(label)} className="rounded-[1rem] bg-muted/50 px-4 py-3">
                    <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                      {label}
                    </div>
                    <div className="mt-2 text-2xl italic text-foreground">{raw}/10</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </header>

        <ModelConfidenceExplainer score={confidence} bullets={confidenceBullets} />

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                    Weekly review
                  </div>
                  <CardTitle className="mt-2 text-2xl italic text-foreground md:text-3xl">
                    {latestWeeklyReview ? "Keep the model fresh" : "Start a weekly rhythm"}
                  </CardTitle>
                </div>
                <div
                  className={`rounded-full px-3 py-1 text-xs ${
                    weeklyReviewState.tone === "good"
                      ? "bg-emerald-500/10 text-emerald-100"
                      : weeklyReviewState.tone === "warn"
                        ? "bg-amber-500/10 text-amber-100"
                        : "bg-rose-500/10 text-rose-100"
                  }`}
                >
                  {latestWeeklyReview ? weeklyReviewState.label : "Due"}
                </div>
              </div>
              <CardDescription>
                {latestWeeklyReview
                  ? `Last review saved ${latestWeeklyReview.createdAt.toLocaleDateString()}. A short review keeps stress, pressure, and support signals current.`
                  : "A weekly review is the fastest way to keep the model honest between larger life changes."}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Link href="/reviews/weekly">
                <Button className="w-full rounded-full sm:w-auto">
                  {latestWeeklyReview ? "Open weekly review" : "Start weekly review"}
                </Button>
              </Link>
              <Link href="/updates/new">
                <Button variant="outline" className="w-full rounded-full sm:w-auto">
                  Add one-off update
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Review cadence
              </div>
              <CardTitle className="text-xl italic text-foreground md:text-2xl">
                {weeklyReviewState.tone === "good"
                  ? "On schedule"
                  : weeklyReviewState.tone === "warn"
                    ? "Review soon"
                    : "Review now"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>
                Use weekly review for baseline drift. Use updates for discrete events like a rent increase, new role, or relationship change.
              </p>
            </CardContent>
          </Card>
        </section>

        {profile.savedBaseViews.length ? (
          <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
            <Card className="border-none bg-card/70">
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                      Saved views
                    </div>
                    <CardTitle className="mt-2 text-2xl italic text-foreground md:text-3xl">
                      Pinned slices
                    </CardTitle>
                  </div>
                  <Link href="/bases">
                    <Button variant="outline" className="w-full rounded-full sm:w-auto">
                      Open bases
                    </Button>
                  </Link>
                </div>
                <CardDescription>
                  Reopen the model cuts you revisit most often.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {profile.savedBaseViews.slice(0, 6).map((savedView) => {
                  const savedState = normalizeBasesState({
                    view: savedView.view,
                    filter: savedView.filter,
                    domain: savedView.domain,
                  })

                  return (
                    <Link
                      key={savedView.id}
                      href={buildBasesHref(savedState)}
                      className="block rounded-[1rem] bg-muted/50 px-4 py-4 transition hover:bg-muted"
                    >
                      <div className="text-sm text-foreground">{savedView.name}</div>
                      <div className="mt-2 text-xs leading-5 text-muted-foreground">
                        {describeSavedBaseView(savedState)}
                      </div>
                    </Link>
                  )
                })}
              </CardContent>
            </Card>

            <Card className="border-none bg-card/70">
              <CardHeader>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                  Why it matters
                </div>
                <CardTitle className="text-xl italic text-foreground md:text-2xl">
                  Faster recurring checks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
                <p>Pin high-signal views once, then reopen them without rebuilding filters.</p>
              </CardContent>
            </Card>
          </section>
        ) : null}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          <MetricPanel
            label="Life Stability Score"
            value={lifeScores.lifeStabilityScore}
            description="Structural steadiness from work, money, relationships, health, and routines. Open “Stability drivers” below for the main upward and downward pulls."
            tone={lifeScores.lifeStabilityScore >= 70 ? "good" : lifeScores.lifeStabilityScore >= 50 ? "warn" : "risk"}
          />
          <MetricPanel
            label="Adaptive Capacity Score"
            value={lifeScores.adaptiveCapacityScore}
            description="Room to absorb change—slack, flexibility, support, and energy. See “Capacity drivers” for what is helping or limiting that headroom."
            tone={lifeScores.adaptiveCapacityScore >= 70 ? "good" : lifeScores.adaptiveCapacityScore >= 50 ? "warn" : "risk"}
          />
          <div className="rounded-[1.5rem] border ambient-line bg-card/80 p-5">
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Recent activity</div>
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
          <DriverList
            title="Stability drivers"
            drivers={lifeScores.lifeStabilityDrivers}
            description="Largest score movements from your current inputs. Deltas are approximate contributions, not separate ratings."
          />
          <DriverList
            title="Capacity drivers"
            drivers={lifeScores.adaptiveCapacityDrivers}
            description="What increases or decreases your ability to handle new demands without the system wobbling."
          />
        </section>

        {refreshableDomains.length ? (
          <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <Card className="border-none bg-card/70">
              <CardHeader>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                  Refresh prompts
                </div>
                <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                  Areas drifting out of date
                </CardTitle>
                <CardDescription>
                  Refresh aging domains before leaning too hard on the next analysis.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2">
                {refreshableDomains.map((domain) => (
                  <div key={domain.title} className="rounded-[1rem] bg-muted/50 px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="text-sm text-foreground">{domain.title}</div>
                      <div
                        className={`rounded-full px-3 py-1 text-xs ${
                          domain.recency.tone === "warn"
                            ? "bg-amber-500/10 text-amber-100"
                            : "bg-rose-500/10 text-rose-100"
                        }`}
                      >
                        {domain.recency.label}
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{domain.summary}</p>
                    <Link
                      href={`/profile/edit${domain.step ? `?step=${domain.step}` : ""}`}
                      className="mt-4 inline-flex items-center gap-2 text-xs text-primary transition hover:text-primary/80"
                    >
                      Refresh this area
                      <ArrowRightIcon className="size-3" />
                    </Link>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-none bg-card/70">
              <CardHeader>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                  Suggested next move
                </div>
                <CardTitle className="text-xl italic text-foreground md:text-2xl">Refresh before you decide</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
                <p>Refreshing stale domains improves confidence and reduces false precision.</p>
                <Link href={`/profile/edit?step=${refreshableDomains[0]?.step ?? "work"}`}>
                  <Button variant="outline" className="w-full rounded-full sm:w-auto">
                    Start with {refreshableDomains[0]?.title ?? "the model"}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </section>
        ) : null}

        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Domains</div>
              <h2 className="text-2xl italic text-foreground md:text-3xl">Current state</h2>
            </div>
            <Link href="/updates/new">
              <Button variant="outline" className="w-full rounded-full sm:w-auto">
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
                  <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
                    <p>{summary.summary}</p>
                    <Link
                      href={`/profile/edit?step=${domainStepMap[summary.title as keyof typeof domainStepMap]}`}
                      className="inline-flex items-center gap-2 text-xs text-primary transition hover:text-primary/80"
                    >
                      Refresh
                      <ArrowRightIcon className="size-3" />
                    </Link>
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
                  <CardTitle className="mt-2 text-2xl italic text-foreground md:text-3xl">What changed</CardTitle>
                </div>
                <Link href="/updates/new" className="text-sm text-primary transition hover:text-primary/80">
                  Add update
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {profile.updates.length ? (
                profile.updates.slice(0, 5).map((update) => (
                  <Link
                    key={update.id}
                    href={`/updates/${update.id}`}
                    className="block rounded-[1rem] bg-muted/50 px-4 py-4 transition hover:bg-muted"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="text-sm text-foreground">{update.parsedSummary}</div>
                        {update.kind === "REVIEW" ? (
                          <div className="rounded-full bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-primary">
                            Review
                          </div>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock3Icon className="size-3" />
                        {update.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{update.rawInput}</p>
                    <div className="mt-3 inline-flex items-center gap-2 text-xs text-primary">
                      View detail
                      <ArrowRightIcon className="size-3" />
                    </div>
                  </Link>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm leading-7 text-muted-foreground">
                  No updates yet. Add one when something real changes—pay shifts, housing, health, relationships—so
                  the model can track drift between full edits.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Recent decisions</div>
                  <CardTitle className="mt-2 text-2xl italic text-foreground md:text-3xl">Evaluations</CardTitle>
                </div>
                <div className="flex items-center gap-4">
                  <Link href="/bases?view=decisions" className="text-sm text-primary transition hover:text-primary/80">
                    Open bases
                  </Link>
                  <Link href="/decisions/new" className="text-sm text-primary transition hover:text-primary/80">
                    New evaluation
                  </Link>
                </div>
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
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm leading-7 text-muted-foreground">
                  No decisions yet. When you are weighing a concrete choice, run an evaluation to see stability,
                  capacity, and fragility against this model.
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </WorkspaceShell>
  )
}
