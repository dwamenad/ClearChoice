import {
  decisionDomainLabels,
  outcomeReflectionLabels,
  type DecisionDomainValue,
  type OutcomeReflectionValue,
} from "@/lib/clearchoice/catalog"
import {
  domainStepMap,
  getDomainSummaries,
  getRecencyState,
  type LifeProfileRecord,
} from "@/lib/clearchoice/profile"

export type BasesView = "decisions" | "reviews" | "stale" | "risks"
export type DecisionFilter = "all" | "open" | "reflected" | "fragility" | "uncertainty"
export type ReviewFilter = "all" | "review" | "manual"
export type StaleFilter = "all" | "warn" | "risk"
export type RiskFilter = "all" | "staleness" | "fragility" | "uncertainty"
export type RiskTone = "warn" | "risk"
export type BaseFilter = DecisionFilter | ReviewFilter | StaleFilter | RiskFilter
export type SavedBaseViewState = {
  view: BasesView
  filter?: BaseFilter | null
  domain?: DecisionDomainValue | null
}

export const baseViewValues = ["decisions", "reviews", "stale", "risks"] as const
export const decisionFilterValues = ["all", "open", "reflected", "fragility", "uncertainty"] as const
export const reviewFilterValues = ["all", "review", "manual"] as const
export const staleFilterValues = ["all", "warn", "risk"] as const
export const riskFilterValues = ["all", "staleness", "fragility", "uncertainty"] as const

export const baseViews: Array<{ value: BasesView; label: string; description: string }> = [
  { value: "decisions", label: "Decisions", description: "Past evaluations and open calls." },
  { value: "reviews", label: "Reviews", description: "Weekly reviews and confirmed life updates." },
  { value: "stale", label: "Stale domains", description: "Areas drifting out of date." },
  { value: "risks", label: "Unresolved risks", description: "Open fragility, uncertainty, and staleness." },
]

export const decisionFilters: Array<{ value: DecisionFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "reflected", label: "Reflected" },
  { value: "fragility", label: "High fragility" },
  { value: "uncertainty", label: "Open uncertainty" },
]

export const reviewFilters: Array<{ value: ReviewFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "review", label: "Weekly review" },
  { value: "manual", label: "Manual update" },
]

export const staleFilters: Array<{ value: StaleFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "warn", label: "Review soon" },
  { value: "risk", label: "Refresh now" },
]

export const riskFilters: Array<{ value: RiskFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "staleness", label: "Staleness" },
  { value: "fragility", label: "Fragility" },
  { value: "uncertainty", label: "Uncertainty" },
]

export type DecisionBaseRow = {
  id: string
  title: string
  href: string
  recordedAt: Date
  domains: DecisionDomainValue[]
  assessment: string
  fragilityScore: number | null
  outcomeLabel: string
  hasOutcome: boolean
  uncertaintyCount: number
}

export type ReviewBaseRow = {
  id: string
  href: string
  summary: string
  rawInput: string
  recordedAt: Date
  kind: "REVIEW" | "MANUAL"
  domains: DecisionDomainValue[]
}

export type StaleDomainRow = {
  id: string
  title: string
  summary: string
  status: string
  recencyLabel: string
  tone: "warn" | "risk"
  href: string
}

export type RiskBaseRow = {
  id: string
  title: string
  summary: string
  sourceLabel: string
  kind: Exclude<RiskFilter, "all">
  tone: RiskTone
  href: string
  domains: DecisionDomainValue[]
  actionLabel: string
  recordedAt: Date | null
}

function sortByDateDesc<T extends { recordedAt: Date | null }>(rows: readonly T[]) {
  return [...rows].sort((left, right) => {
    const leftValue = left.recordedAt?.getTime() ?? 0
    const rightValue = right.recordedAt?.getTime() ?? 0
    return rightValue - leftValue
  })
}

function sortRiskRows(rows: readonly RiskBaseRow[]) {
  return [...rows].sort((left, right) => {
    const toneScore = (tone: RiskTone) => (tone === "risk" ? 2 : 1)
    const toneDelta = toneScore(right.tone) - toneScore(left.tone)

    if (toneDelta !== 0) {
      return toneDelta
    }

    const dateDelta = (right.recordedAt?.getTime() ?? 0) - (left.recordedAt?.getTime() ?? 0)
    if (dateDelta !== 0) {
      return dateDelta
    }

    return left.title.localeCompare(right.title)
  })
}

export function isBasesView(value: string): value is BasesView {
  return (baseViewValues as readonly string[]).includes(value)
}

export function getFilterOptionsForView(view: BasesView) {
  switch (view) {
    case "decisions":
      return decisionFilters
    case "reviews":
      return reviewFilters
    case "stale":
      return staleFilters
    case "risks":
      return riskFilters
  }
}

export function normalizeBasesState(input: {
  view?: string | null
  filter?: string | null
  domain?: string | null
}): SavedBaseViewState {
  const view = input.view && isBasesView(input.view) ? input.view : "decisions"
  const allowedFilters = getFilterOptionsForView(view).map((option) => option.value)
  const filter =
    input.filter && allowedFilters.includes(input.filter as BaseFilter) && input.filter !== "all"
      ? (input.filter as BaseFilter)
      : null
  const domain =
    view !== "stale" &&
    input.domain &&
    (Object.keys(decisionDomainLabels) as DecisionDomainValue[]).includes(input.domain as DecisionDomainValue)
      ? (input.domain as DecisionDomainValue)
      : null

  return { view, filter, domain }
}

export function buildBasesHref(state: SavedBaseViewState) {
  const params = new URLSearchParams()
  params.set("view", state.view)

  if (state.filter) {
    params.set("filter", state.filter)
  }

  if (state.domain) {
    params.set("domain", state.domain)
  }

  const query = params.toString()
  return query ? `/bases?${query}` : "/bases"
}

export function describeSavedBaseView(state: SavedBaseViewState) {
  const viewLabel = baseViews.find((view) => view.value === state.view)?.label ?? "View"
  const filterLabel =
    state.filter
      ? getFilterOptionsForView(state.view).find((option) => option.value === state.filter)?.label ?? state.filter
      : null
  const domainLabel = state.domain ? decisionDomainLabels[state.domain] : null

  return [viewLabel, filterLabel, domainLabel].filter(Boolean).join(" · ")
}

export function getDecisionBaseRows(profile: LifeProfileRecord): DecisionBaseRow[] {
  return sortByDateDesc(
    profile.decisions.map((decision) => ({
      id: decision.id,
      href: `/decisions/${decision.id}`,
      title: decision.title,
      recordedAt: decision.createdAt,
      domains: [...decision.domainTags] as DecisionDomainValue[],
      assessment:
        decision.analysis?.netAssessment ??
        decision.analysis?.summary ??
        "Analysis saved.",
      fragilityScore: decision.scoreBreakdown?.decisionFragilityScore ?? null,
      outcomeLabel: decision.outcomeRating
        ? outcomeReflectionLabels[decision.outcomeRating as OutcomeReflectionValue]
        : "Open",
      hasOutcome: Boolean(decision.outcomeRecordedAt),
      uncertaintyCount: Array.isArray(decision.analysis?.uncertaintySignals)
        ? decision.analysis.uncertaintySignals.length
        : 0,
    })),
  )
}

export function getReviewBaseRows(profile: LifeProfileRecord): ReviewBaseRow[] {
  return sortByDateDesc(
    profile.updates.map((update) => ({
      id: update.id,
      href: `/updates/${update.id}`,
      summary: update.parsedSummary,
      rawInput: update.rawInput,
      recordedAt: update.createdAt,
      kind: update.kind,
      domains: [...update.detectedDomains] as DecisionDomainValue[],
    })),
  )
}

export function getStaleDomainRows(profile: LifeProfileRecord): StaleDomainRow[] {
  return getDomainSummaries(profile)
    .map((summary) => {
      const recency = getRecencyState(summary.updatedAt)
      const step = domainStepMap[summary.title as keyof typeof domainStepMap]

      return {
        id: summary.title,
        title: summary.title,
        summary: summary.summary,
        status: summary.status,
        recencyLabel: recency.label,
        tone: recency.tone,
        href: `/profile/edit${step ? `?step=${step}` : ""}`,
      }
    })
    .filter((row): row is StaleDomainRow => row.tone === "warn" || row.tone === "risk")
}

export function getRiskBaseRows(profile: LifeProfileRecord): RiskBaseRow[] {
  const staleRisks: RiskBaseRow[] = getStaleDomainRows(profile).map((row) => ({
    id: `stale-${row.id}`,
    title: `${row.title} is aging`,
    summary: `${row.recencyLabel}. Refresh this domain before treating the model as current.`,
    sourceLabel: "Domain staleness",
    kind: "staleness",
    tone: row.tone,
    href: row.href,
    domains: [],
    actionLabel: "Refresh domain",
    recordedAt: null,
  }))

  const decisionRisks: RiskBaseRow[] = profile.decisions.flatMap((decision) => {
    const rows: RiskBaseRow[] = []
    const domains = [...decision.domainTags] as DecisionDomainValue[]
    const fragilityScore = decision.scoreBreakdown?.decisionFragilityScore ?? 0
    const uncertaintySignals = Array.isArray(decision.analysis?.uncertaintySignals)
      ? decision.analysis.uncertaintySignals
      : []
    const open = !decision.outcomeRecordedAt

    if (open && fragilityScore >= 65) {
      rows.push({
        id: `fragility-${decision.id}`,
        title: decision.title,
        summary:
          decision.analysis?.fragilityImpact ??
          decision.analysis?.summary ??
          "This move still carries meaningful structural downside.",
        sourceLabel: "Decision fragility",
        kind: "fragility",
        tone: fragilityScore >= 80 ? "risk" : "warn",
        href: `/decisions/${decision.id}`,
        domains,
        actionLabel: "Review decision",
        recordedAt: decision.createdAt,
      })
    }

    if (open && uncertaintySignals.length) {
      rows.push({
        id: `uncertainty-${decision.id}`,
        title: decision.title,
        summary: uncertaintySignals[0] ?? "Open uncertainty is still affecting this decision.",
        sourceLabel: "Open uncertainty",
        kind: "uncertainty",
        tone: uncertaintySignals.length >= 2 ? "risk" : "warn",
        href: `/decisions/${decision.id}`,
        domains,
        actionLabel: "Inspect assumptions",
        recordedAt: decision.createdAt,
      })
    }

    return rows
  })

  return sortRiskRows([...staleRisks, ...decisionRisks])
}

export function formatDecisionDomains(domains: readonly DecisionDomainValue[]) {
  return domains.map((domain) => decisionDomainLabels[domain]).join(", ")
}

export function hasMatchingDomain(
  domains: readonly DecisionDomainValue[],
  activeDomain: string,
) {
  return activeDomain === "all" || domains.includes(activeDomain as DecisionDomainValue)
}
