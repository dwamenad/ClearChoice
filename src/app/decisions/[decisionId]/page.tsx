import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { getGoalBacklinks, getRelatedUpdatesForDecision } from "@/lib/clearchoice/backlinks"
import { DriverList } from "@/components/driver-list"
import { MetricPanel } from "@/components/metric-panel"
import { OutcomeReflectionForm } from "@/components/outcome-reflection-form"
import { ScenarioSimulator } from "@/components/scenario-simulator"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { listDecisionDomains, toScoringContextFromSnapshot } from "@/lib/clearchoice/profile"
import { getDecisionForUser, requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"
import { calculateDecisionFitScore, type ScoreDriver } from "@/lib/clearchoice/scoring"


function BulletList({ title, items }: { title: string; items: string[] }) {
  return (
    <Card className="border-none bg-card/70">
      <CardHeader>
        <CardTitle className="text-2xl italic text-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3 text-sm leading-7 text-muted-foreground">
          {items.map((item) => (
            <li key={item}>• {item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default async function DecisionDetailPage({
  params,
}: {
  params: Promise<{ decisionId: string }>
}) {
  const user = await requireUser()
  const profile = await requireLifeProfileForUser(user.id)
  const { decisionId } = await params
  const decision = await getDecisionForUser(user.id, decisionId)

  if (!decision || !decision.analysis || !decision.scoreBreakdown) {
    notFound()
  }

  const fragilityTone =
    decision.scoreBreakdown.decisionFragilityScore >= 70
      ? "risk"
      : decision.scoreBreakdown.decisionFragilityScore >= 50
        ? "warn"
        : "good"

  const factSignals = Array.isArray(decision.analysis.factSignals)
    ? decision.analysis.factSignals.map(String)
    : []
  const inferredSignals = Array.isArray(decision.analysis.inferredSignals)
    ? decision.analysis.inferredSignals.map(String)
    : []
  const simulationProfile = decision.snapshot
    ? toScoringContextFromSnapshot(decision.snapshot.snapshotJson, decision.snapshot.scoreJson)
    : null
  const relatedUpdates = getRelatedUpdatesForDecision(decision, profile.updates)
  const goalBacklinks = getGoalBacklinks(profile.goalProfile, decision.domainTags)
  const decisionFitScore = calculateDecisionFitScore(
    {
      lifeStabilityScore: decision.scoreBreakdown.lifeStabilityScore,
      adaptiveCapacityScore: decision.scoreBreakdown.adaptiveCapacityScore,
      decisionFragilityScore: decision.scoreBreakdown.decisionFragilityScore,
    },
    simulationProfile,
  )
  const scoreDrivers =
    typeof decision.scoreBreakdown.drivers === "object" && decision.scoreBreakdown.drivers
      ? (decision.scoreBreakdown.drivers as {
          lifeStability?: ScoreDriver[]
          fragility?: ScoreDriver[]
        })
      : {}

  return (
    <WorkspaceShell currentPath="/decisions/new" userName={user.name}>
      <div className="space-y-10">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/history">
            <Button variant="ghost" className="rounded-full px-3">
              <ArrowLeftIcon />
              Back to history
            </Button>
          </Link>
          <div className="rounded-full border ambient-line bg-card px-4 py-2 text-xs tracking-[0.18em] uppercase text-muted-foreground">
            {listDecisionDomains(decision.domainTags)}
          </div>
        </div>

        <header className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem] xl:gap-8">
          <div className="space-y-5">
            <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
              Decision analysis
            </div>
            <h1 className="max-w-4xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
              {decision.title}
            </h1>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
              {decision.description}
            </p>
          </div>
          <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Net assessment
              </div>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                {decision.analysis.netAssessment}
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                {decision.analysis.summary}
              </CardDescription>
            </CardHeader>
          </Card>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5 lg:gap-5">
          <MetricPanel
            label="Life Stability"
            value={decision.scoreBreakdown.lifeStabilityScore}
            description="The structural stability of your life model at the time this decision was evaluated."
            tone={decision.scoreBreakdown.lifeStabilityScore >= 70 ? "good" : "warn"}
          />
          <MetricPanel
            label="Adaptive Capacity"
            value={decision.scoreBreakdown.adaptiveCapacityScore}
            description="How much change the system could absorb before routine or buffers started to fail."
            tone={decision.scoreBreakdown.adaptiveCapacityScore >= 70 ? "good" : "warn"}
          />
          <MetricPanel
            label="Decision Fragility"
            value={decision.scoreBreakdown.decisionFragilityScore}
            description="How likely this move was to create cascading problems given the current life model."
            tone={fragilityTone}
          />
          <MetricPanel
            label="Goal Alignment"
            value={decision.scoreBreakdown.goalAlignmentScore ?? 50}
            description="How well the move aligned with your stated priorities and longer-term direction."
            tone={(decision.scoreBreakdown.goalAlignmentScore ?? 50) >= 65 ? "good" : "warn"}
          />
          <MetricPanel
            label="Weighted Fit"
            value={decisionFitScore}
            description="Preference-adjusted fit after applying your current weighting for stability, adaptability, and fragility."
            tone={decisionFitScore >= 70 ? "good" : decisionFitScore >= 50 ? "warn" : "risk"}
          />
        </section>

        {simulationProfile ? (
          <ScenarioSimulator
            profile={simulationProfile}
            decisionInput={{
              title: decision.title,
              description: decision.description,
              pros: decision.pros,
              cons: decision.cons,
              timeframe: decision.timeframe,
              urgency: decision.urgency,
              domainTags: decision.domainTags,
              userNotes: decision.userNotes,
            }}
            baseline={{
              netAssessment: decision.analysis.netAssessment,
              summary: decision.analysis.summary,
              lifeStabilityScore: decision.scoreBreakdown.lifeStabilityScore,
              adaptiveCapacityScore: decision.scoreBreakdown.adaptiveCapacityScore,
              decisionFragilityScore: decision.scoreBreakdown.decisionFragilityScore,
              decisionFitScore,
              goalAlignmentScore: decision.scoreBreakdown.goalAlignmentScore ?? 50,
            }}
          />
        ) : null}

        <section className="grid gap-5 xl:grid-cols-3">
            <Card className="border-none bg-card/70 xl:col-span-2">
            <CardHeader>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                Domain-by-domain consequence breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {[
                ["Financial impact", decision.analysis.financialImpact],
                ["Work and career impact", decision.analysis.workImpact],
                ["Relationship and family impact", decision.analysis.relationshipImpact],
                ["Health and routine impact", decision.analysis.healthImpact],
                ["Goal alignment", decision.analysis.goalAlignmentImpact],
                ["System fragility", decision.analysis.fragilityImpact],
              ].map(([title, copy]) => (
                <div key={title} className="rounded-[1rem] bg-muted/50 px-4 py-4">
                  <div className="text-sm text-foreground">{title}</div>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{copy}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <OutcomeReflectionForm
            decisionId={decision.id}
            initialRating={decision.outcomeRating}
            initialReflection={decision.outcomeReflection}
          />
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <BulletList title="What improves" items={decision.analysis.whatImproves} />
          <BulletList title="What becomes more fragile" items={decision.analysis.moreFragile} />
          <BulletList title="What you may be underestimating" items={decision.analysis.underestimated} />
          <BulletList title="What would make this safer" items={decision.analysis.saferConditions} />
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-xl italic md:text-2xl">Questions to answer before acting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-7 text-muted-foreground">
              {decision.analysis.questionsToAnswer.map((item) => (
                <div key={item} className="rounded-[1rem] bg-muted/50 px-4 py-4">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-xl italic md:text-2xl">Why the engine said this</CardTitle>
              <CardDescription>
                Facts are inputs from your life model. Inferences are model judgments made from those facts. Uncertainty is called out separately.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Facts</div>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
                  {factSignals.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Inferences</div>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
                  {inferredSignals.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Uncertainty</div>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
                  {decision.analysis.uncertaintySignals.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <DriverList title="Main score drivers" drivers={scoreDrivers.lifeStability ?? []} />
          <DriverList title="Fragility drivers" drivers={scoreDrivers.fragility ?? []} />
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-xl italic md:text-2xl">Linked updates</CardTitle>
              <CardDescription>
                Recent changes that likely shaped this analysis.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedUpdates.length ? (
                relatedUpdates.map(({ update, sharedDomains }) => (
                  <Link
                    key={update.id}
                    href={`/updates/${update.id}`}
                    className="block rounded-[1rem] bg-muted/50 px-4 py-4 transition hover:bg-muted"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="text-sm text-foreground">{update.parsedSummary}</div>
                      <div className="text-xs text-muted-foreground">
                        {update.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {sharedDomains.map((domain) => (
                        <span
                          key={`${update.id}-${domain}`}
                          className="rounded-full bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-primary"
                        >
                          {domain.toLowerCase()}
                        </span>
                      ))}
                      {update.kind === "REVIEW" ? (
                        <span className="rounded-full bg-muted px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                          Weekly review
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{update.rawInput}</p>
                  </Link>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No strong update backlinks were detected for this decision.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-xl italic md:text-2xl">Goal backlinks</CardTitle>
              <CardDescription>
                Goals, values, and guardrails this decision appears to touch.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                  Relevant values
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {goalBacklinks.values.length ? (
                    goalBacklinks.values.map((value) => (
                      <span
                        key={value}
                        className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary"
                      >
                        {value}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">No strong value match detected.</span>
                  )}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                    Short-term goals
                  </div>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
                    {goalBacklinks.shortTermGoals.map((goal) => (
                      <li key={goal}>• {goal}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                    Long-term goals
                  </div>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
                    {goalBacklinks.longTermGoals.map((goal) => (
                      <li key={goal}>• {goal}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {goalBacklinks.nonNegotiables.length ? (
                <div>
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                    Non-negotiables
                  </div>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
                    {goalBacklinks.nonNegotiables.map((goal) => (
                      <li key={goal}>• {goal}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link href="/decisions/new">
            <Button className="w-full rounded-full sm:w-auto">
              Evaluate another decision
              <ArrowRightIcon />
            </Button>
          </Link>
          <Link href="/updates/new">
            <Button variant="outline" className="w-full rounded-full sm:w-auto">
              Refresh the life model first
            </Button>
          </Link>
        </div>
      </div>
    </WorkspaceShell>
  )
}
