import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { getGoalBacklinks, getRelatedDecisionsForUpdate } from "@/lib/clearchoice/backlinks"
import { decisionDomainLabels } from "@/lib/clearchoice/catalog"
import { getLifeUpdateForUser, requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type SuggestedChange = {
  domain: string
  field: string
  label: string
  explanation: string
  nextValue: unknown
}


export default async function LifeUpdateDetailPage({
  params,
}: {
  params: Promise<{ updateId: string }>
}) {
  const user = await requireUser()
  const profile = await requireLifeProfileForUser(user.id)
  const { updateId } = await params
  const update = await getLifeUpdateForUser(user.id, updateId)

  if (!update) {
    notFound()
  }

  const relatedDecisions = getRelatedDecisionsForUpdate(update, profile.decisions)
  const goalBacklinks = getGoalBacklinks(profile.goalProfile, update.detectedDomains)
  const suggestedChanges = Array.isArray(update.suggestedChanges)
    ? (update.suggestedChanges as SuggestedChange[])
    : []

  return (
    <WorkspaceShell currentPath="/updates/new" userName={user.name}>
      <div className="space-y-10">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/history">
            <Button variant="ghost" className="rounded-full px-3">
              <ArrowLeftIcon />
              Back to history
            </Button>
          </Link>
          <div className="rounded-full border ambient-line bg-card px-4 py-2 text-xs tracking-[0.18em] uppercase text-muted-foreground">
            {update.kind === "REVIEW" ? "Weekly review" : "Life update"}
          </div>
        </div>

        <header className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-8">
          <div className="space-y-5">
            <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
              Update detail
            </div>
            <h1 className="max-w-4xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
              {update.parsedSummary}
            </h1>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
              {update.rawInput}
            </p>
          </div>
          <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Recorded
              </div>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                {update.createdAt.toLocaleDateString()}
              </CardTitle>
              <CardDescription>
                {update.kind === "REVIEW"
                  ? "A structured weekly baseline refresh."
                  : "A confirmed change that modified the life model."}
              </CardDescription>
            </CardHeader>
          </Card>
        </header>

        <section className="grid gap-5 xl:grid-cols-2">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-xl italic md:text-2xl">Detected domains</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {update.detectedDomains.map((domain) => (
                <span
                  key={domain}
                  className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary"
                >
                  {decisionDomainLabels[domain]}
                </span>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-xl italic md:text-2xl">Structured changes</CardTitle>
              <CardDescription>
                The fields this update refreshed in the life model.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestedChanges.map((change) => (
                <div key={`${change.field}-${change.label}`} className="rounded-[1rem] bg-muted/50 px-4 py-4">
                  <div className="text-sm text-foreground">{change.label}</div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">{change.explanation}</p>
                  <div className="mt-3 rounded-xl border ambient-line bg-card px-3 py-2 text-sm text-foreground">
                    Proposed value: {Array.isArray(change.nextValue) ? change.nextValue.join(", ") : String(change.nextValue)}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-xl italic md:text-2xl">Linked decisions</CardTitle>
              <CardDescription>
                Decisions this update likely influenced.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedDecisions.length ? (
                relatedDecisions.map(({ decision, sharedDomains }) => (
                  <Link
                    key={decision.id}
                    href={`/decisions/${decision.id}`}
                    className="block rounded-[1rem] bg-muted/50 px-4 py-4 transition hover:bg-muted"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm text-foreground">{decision.title}</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {sharedDomains.map((domain) => (
                            <span
                              key={`${decision.id}-${domain}`}
                              className="rounded-full bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-primary"
                            >
                              {decisionDomainLabels[domain]}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {decision.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {decision.analysis?.summary ?? decision.analysis?.netAssessment ?? "Decision saved."}
                    </p>
                  </Link>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No strong decision backlinks were detected for this update yet.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-xl italic md:text-2xl">Goal backlinks</CardTitle>
              <CardDescription>
                Goals and values this update appears to affect.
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
      </div>
    </WorkspaceShell>
  )
}
