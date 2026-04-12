import Link from "next/link"
import { ArrowRightIcon, FilterIcon, PinIcon, Trash2Icon } from "lucide-react"

import { deleteSavedBaseViewAction, saveBaseViewAction } from "@/actions/bases"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  baseViews,
  buildBasesHref,
  decisionFilters,
  describeSavedBaseView,
  formatDecisionDomains,
  getDecisionBaseRows,
  getReviewBaseRows,
  getRiskBaseRows,
  getStaleDomainRows,
  hasMatchingDomain,
  normalizeBasesState,
  reviewFilters,
  riskFilters,
  staleFilters,
  type DecisionFilter,
  type ReviewFilter,
  type RiskFilter,
  type SavedBaseViewState,
  type StaleFilter,
} from "@/lib/clearchoice/bases"
import { decisionDomainLabels, decisionDomainValues } from "@/lib/clearchoice/catalog"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"
import { cn } from "@/lib/utils"


function badgeToneClass(tone: "warn" | "risk") {
  return tone === "risk"
    ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
    : "border-amber-500/30 bg-amber-500/10 text-amber-200"
}

function buildHref(current: URLSearchParams, patch: Record<string, string | undefined>) {
  const next = new URLSearchParams(current)

  Object.entries(patch).forEach(([key, value]) => {
    if (!value || value === "all") {
      next.delete(key)
      return
    }

    next.set(key, value)
  })

  const normalized = normalizeBasesState({
    view: next.get("view"),
    filter: next.get("filter"),
    domain: next.get("domain"),
  })

  return buildBasesHref(normalized)
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full border px-3 py-2 text-xs transition",
        active
          ? "border-primary/30 bg-primary/10 text-foreground"
          : "border-border bg-card/60 text-muted-foreground hover:border-primary/20 hover:text-foreground",
      )}
    >
      {children}
    </Link>
  )
}

function suggestSavedViewName(state: SavedBaseViewState) {
  if (state.view === "decisions" && state.filter === "open" && state.domain) {
    return `Open ${decisionDomainLabels[state.domain].toLowerCase()} decisions`
  }

  if (state.view === "stale" && state.filter === "warn") {
    return "Domains to refresh this week"
  }

  if (state.view === "stale" && state.filter === "risk") {
    return "Domains that need refresh now"
  }

  if (state.view === "risks" && state.filter === "fragility" && state.domain) {
    return `Fragile ${decisionDomainLabels[state.domain].toLowerCase()} calls`
  }

  if (state.view === "risks" && state.filter === "uncertainty") {
    return "Open assumptions"
  }

  return `Saved ${state.view} view`
}

export default async function BasesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireUser()
  const profile = await requireLifeProfileForUser(user.id)
  const params = await searchParams
  const currentParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === "string") {
      currentParams.set(key, value)
    }
  })

  const currentState = normalizeBasesState({
    view: typeof params.view === "string" ? params.view : null,
    filter: typeof params.filter === "string" ? params.filter : null,
    domain: typeof params.domain === "string" ? params.domain : null,
  })
  const currentHref = buildBasesHref(currentState)
  const decisionRows = getDecisionBaseRows(profile)
  const reviewRows = getReviewBaseRows(profile)
  const staleRows = getStaleDomainRows(profile)
  const riskRows = getRiskBaseRows(profile)
  const activeView = baseViews.find((item) => item.value === currentState.view) ?? baseViews[0]
  const filterOptions =
    currentState.view === "decisions"
      ? decisionFilters
      : currentState.view === "reviews"
        ? reviewFilters
        : currentState.view === "stale"
          ? staleFilters
          : riskFilters

  const filteredDecisionRows = decisionRows.filter((row) => {
    if (!hasMatchingDomain(row.domains, currentState.domain ?? "all")) {
      return false
    }

    switch (currentState.filter as DecisionFilter | null) {
      case "open":
        return !row.hasOutcome
      case "reflected":
        return row.hasOutcome
      case "fragility":
        return (row.fragilityScore ?? 0) >= 65
      case "uncertainty":
        return row.uncertaintyCount > 0
      default:
        return true
    }
  })

  const filteredReviewRows = reviewRows.filter((row) => {
    if (!hasMatchingDomain(row.domains, currentState.domain ?? "all")) {
      return false
    }

    switch (currentState.filter as ReviewFilter | null) {
      case "review":
        return row.kind === "REVIEW"
      case "manual":
        return row.kind !== "REVIEW"
      default:
        return true
    }
  })

  const filteredStaleRows = staleRows.filter((row) => {
    switch (currentState.filter as StaleFilter | null) {
      case "warn":
        return row.tone === "warn"
      case "risk":
        return row.tone === "risk"
      default:
        return true
    }
  })

  const filteredRiskRows = riskRows.filter((row) => {
    if (!hasMatchingDomain(row.domains, currentState.domain ?? "all") && row.kind !== "staleness") {
      return false
    }

    switch (currentState.filter as RiskFilter | null) {
      case "staleness":
      case "fragility":
      case "uncertainty":
        return row.kind === currentState.filter
      default:
        return true
    }
  })

  const stats = {
    decisions: decisionRows.length,
    reviews: reviewRows.length,
    stale: staleRows.length,
    risks: riskRows.length,
  }

  return (
    <WorkspaceShell currentPath="/bases" userName={user.name}>
      <div className="space-y-8 md:space-y-10">
        <header className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-8">
          <div className="space-y-5">
            <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">Bases</div>
            <h1 className="max-w-4xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
              Filter the model.
            </h1>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
              A compact operating surface for decisions, reviews, stale domains, unresolved risks, and now pinned views.
            </p>
          </div>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Active view
              </div>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                {activeView.label}
              </CardTitle>
              <CardDescription>{activeView.description}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-2">
              {baseViews.map((item) => (
                <div key={item.value} className="rounded-[1rem] bg-muted/50 px-4 py-3">
                  <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                    {item.label}
                  </div>
                  <div className="mt-2 text-2xl italic text-foreground">
                    {stats[item.value]}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </header>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-muted-foreground">
                <PinIcon className="size-3.5" />
                Saved views
              </div>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                Pinned queries
              </CardTitle>
              <CardDescription>
                Reopen the exact slices of the model you check most often.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {profile.savedBaseViews.length ? (
                profile.savedBaseViews.map((savedView) => {
                  const savedState = normalizeBasesState({
                    view: savedView.view,
                    filter: savedView.filter,
                    domain: savedView.domain,
                  })

                  return (
                    <div key={savedView.id} className="rounded-[1rem] bg-muted/50 px-4 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            href={buildBasesHref(savedState)}
                            className="text-sm text-foreground transition hover:text-primary"
                          >
                            {savedView.name}
                          </Link>
                          <div className="mt-2 text-xs leading-5 text-muted-foreground">
                            {describeSavedBaseView(savedState)}
                          </div>
                        </div>
                        <form action={deleteSavedBaseViewAction}>
                          <input type="hidden" name="savedViewId" value={savedView.id} />
                          <input type="hidden" name="returnTo" value={currentHref} />
                          <Button type="submit" variant="ghost" size="icon" className="size-8 rounded-full">
                            <Trash2Icon className="size-4" />
                          </Button>
                        </form>
                      </div>
                      <div className="mt-4 inline-flex items-center gap-2 text-xs text-primary">
                        Open view
                        <ArrowRightIcon className="size-3" />
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground md:col-span-2">
                  No saved views yet. Pin the current filters on the right and they will stay attached to your workspace.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Pin current view
              </div>
              <CardTitle className="text-xl italic text-foreground md:text-2xl">
                Save this query
              </CardTitle>
              <CardDescription>
                Current slice: {describeSavedBaseView(currentState)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={saveBaseViewAction} className="space-y-4">
                <input type="hidden" name="view" value={currentState.view} />
                <input type="hidden" name="filter" value={currentState.filter ?? ""} />
                <input type="hidden" name="domain" value={currentState.domain ?? ""} />
                <input type="hidden" name="returnTo" value={currentHref} />
                <Input
                  name="name"
                  required
                  minLength={2}
                  maxLength={48}
                  defaultValue={suggestSavedViewName(currentState)}
                  placeholder="Open career decisions"
                />
                <Button type="submit" className="w-full rounded-full">
                  Save view
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {baseViews.map((item) => (
              <FilterLink
                key={item.value}
                href={buildHref(currentParams, { view: item.value, filter: undefined, domain: undefined })}
                active={currentState.view === item.value}
              >
                {item.label}
              </FilterLink>
            ))}
          </div>

          <Card className="border-none bg-card/70">
            <CardContent className="space-y-4 pt-6">
              <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.18em] uppercase text-muted-foreground">
                <FilterIcon className="size-3.5" />
                Filters
              </div>

              {currentState.view === "decisions" ||
              currentState.view === "reviews" ||
              currentState.view === "risks" ? (
                <div className="flex flex-wrap gap-2">
                  <FilterLink
                    href={buildHref(currentParams, { domain: undefined })}
                    active={!currentState.domain}
                  >
                    All domains
                  </FilterLink>
                  {decisionDomainValues.map((value) => (
                    <FilterLink
                      key={value}
                      href={buildHref(currentParams, { domain: value })}
                      active={currentState.domain === value}
                    >
                      {decisionDomainLabels[value]}
                    </FilterLink>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2">
                {filterOptions.map((item) => (
                  <FilterLink
                    key={item.value}
                    href={buildHref(currentParams, { filter: item.value })}
                    active={(currentState.filter ?? "all") === item.value}
                  >
                    {item.label}
                  </FilterLink>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                {activeView.label}
              </div>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                {currentState.view === "decisions"
                  ? `${filteredDecisionRows.length} decision records`
                  : currentState.view === "reviews"
                    ? `${filteredReviewRows.length} review records`
                    : currentState.view === "stale"
                      ? `${filteredStaleRows.length} stale areas`
                      : `${filteredRiskRows.length} open risks`}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentState.view === "decisions" ? (
                filteredDecisionRows.length ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Decision</TableHead>
                        <TableHead>Assessment</TableHead>
                        <TableHead>Fragility</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Recorded</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDecisionRows.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="min-w-64">
                            <Link href={row.href} className="text-foreground transition hover:text-primary">
                              {row.title}
                            </Link>
                            <div className="mt-1 text-xs leading-5 text-muted-foreground">
                              {formatDecisionDomains(row.domains)}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-sm whitespace-normal text-muted-foreground">
                            {row.assessment}
                          </TableCell>
                          <TableCell>
                            {row.fragilityScore !== null ? `${row.fragilityScore}/100` : "Unscored"}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant={row.hasOutcome ? "secondary" : "outline"}>
                                {row.outcomeLabel}
                              </Badge>
                              {row.uncertaintyCount ? (
                                <Badge variant="outline">{row.uncertaintyCount} uncertainty</Badge>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell>{row.recordedAt.toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                    No decisions match the current filters.
                  </div>
                )
              ) : null}

              {currentState.view === "reviews" ? (
                filteredReviewRows.length ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Update</TableHead>
                        <TableHead>Kind</TableHead>
                        <TableHead>Domains</TableHead>
                        <TableHead>Recorded</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredReviewRows.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="min-w-72">
                            <Link href={row.href} className="text-foreground transition hover:text-primary">
                              {row.summary}
                            </Link>
                            <div className="mt-1 text-xs leading-5 text-muted-foreground">
                              {row.rawInput}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={row.kind === "REVIEW" ? "secondary" : "outline"}>
                              {row.kind === "REVIEW" ? "Weekly review" : "Manual update"}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDecisionDomains(row.domains)}</TableCell>
                          <TableCell>{row.recordedAt.toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                    No reviews or updates match the current filters.
                  </div>
                )
              ) : null}

              {currentState.view === "stale" ? (
                filteredStaleRows.length ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Domain</TableHead>
                        <TableHead>Recency</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStaleRows.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="min-w-64">
                            <div className="text-foreground">{row.title}</div>
                            <div className="mt-1 whitespace-normal text-xs leading-5 text-muted-foreground">
                              {row.summary}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={badgeToneClass(row.tone)} variant="outline">
                              {row.recencyLabel}
                            </Badge>
                          </TableCell>
                          <TableCell className="whitespace-normal text-muted-foreground">
                            {row.status}
                          </TableCell>
                          <TableCell>
                            <Link href={row.href} className="inline-flex items-center gap-2 text-sm text-primary">
                              Refresh
                              <ArrowRightIcon className="size-3" />
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                    No stale areas match the current filters.
                  </div>
                )
              ) : null}

              {currentState.view === "risks" ? (
                filteredRiskRows.length ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Risk</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Next step</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRiskRows.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="min-w-72">
                            <div className="text-foreground">{row.title}</div>
                            <div className="mt-1 whitespace-normal text-xs leading-5 text-muted-foreground">
                              {row.summary}
                            </div>
                            {row.domains.length ? (
                              <div className="mt-2 text-xs text-muted-foreground">
                                {formatDecisionDomains(row.domains)}
                              </div>
                            ) : null}
                          </TableCell>
                          <TableCell>{row.sourceLabel}</TableCell>
                          <TableCell>
                            <Badge className={badgeToneClass(row.tone)} variant="outline">
                              {row.tone === "risk" ? "High" : "Review"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Link href={row.href} className="inline-flex items-center gap-2 text-sm text-primary">
                              {row.actionLabel}
                              <ArrowRightIcon className="size-3" />
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                    No unresolved risks match the current filters.
                  </div>
                )
              ) : null}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Next move
              </div>
              <CardTitle className="text-xl italic text-foreground md:text-2xl">
                Keep the model operable
              </CardTitle>
              <CardDescription>
                Saved views are meant to shorten the path to action, not add more reading.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>Pin the slices you revisit often instead of rebuilding filters every time.</p>
              <p>Use saved views for recurring checks like open career decisions or stale areas before a big week.</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/decisions/new">
                  <Button className="w-full rounded-full sm:w-auto">Evaluate</Button>
                </Link>
                <Link href="/reviews/weekly">
                  <Button variant="outline" className="w-full rounded-full sm:w-auto">
                    Weekly review
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </WorkspaceShell>
  )
}
