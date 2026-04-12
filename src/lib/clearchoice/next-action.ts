import { getRecencyState } from "@/lib/clearchoice/confidence"
import { domainStepMap } from "@/lib/clearchoice/profile"

type RecencyState = ReturnType<typeof getRecencyState>

export type NextBestAction = {
  title: string
  body: string
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
  tone: "default" | "warn" | "risk"
}

type RefreshableDomain = {
  title: string
  recency: RecencyState
  step?: string
}

type WeeklyReviewState = RecencyState

export function resolveNextBestAction(input: {
  confidence: number
  updatesCount: number
  decisionsCount: number
  latestWeeklyReview: { createdAt: Date } | null
  weeklyReviewState: WeeklyReviewState
  refreshableDomains: RefreshableDomain[]
}): NextBestAction {
  const {
    confidence,
    updatesCount,
    decisionsCount,
    latestWeeklyReview,
    weeklyReviewState,
    refreshableDomains,
  } = input

  if (!latestWeeklyReview || weeklyReviewState.tone !== "good") {
    return {
      title: "Next best step: refresh your weekly snapshot",
      body: latestWeeklyReview
        ? `Your last weekly review is ${weeklyReviewState.label.toLowerCase()}. A short check-in keeps stress, support, and pressure signals honest before the next big decision.`
        : "You have not saved a weekly review yet. It is the fastest way to keep the model honest between larger life edits.",
      primaryHref: "/reviews/weekly",
      primaryLabel: latestWeeklyReview ? "Open weekly review" : "Start weekly review",
      secondaryHref: "/updates/new",
      secondaryLabel: "Log a one-off update",
      tone: weeklyReviewState.tone === "risk" ? "risk" : "warn",
    }
  }

  if (refreshableDomains.length > 0) {
    const toneOrder = { risk: 0, warn: 1, good: 2 }
    const sorted = [...refreshableDomains].sort(
      (a, b) => toneOrder[a.recency.tone] - toneOrder[b.recency.tone],
    )
    const domain = sorted[0]
    const step =
      domain.title in domainStepMap
        ? domainStepMap[domain.title as keyof typeof domainStepMap]
        : undefined
    const href = step ? `/profile/edit?step=${step}` : "/profile/edit"

    return {
      title: `Next best step: update ${domain.title.toLowerCase()}`,
      body: `This area is ${domain.recency.label.toLowerCase()} (${domain.recency.ageInDays != null ? `${domain.recency.ageInDays} days since last edit` : "needs a timestamp"}). Refreshing it improves score accuracy and decision previews.`,
      primaryHref: href,
      primaryLabel: "Open model editor",
      secondaryHref: "/updates/new",
      secondaryLabel: "Capture a quick life update",
      tone: domain.recency.tone === "risk" ? "risk" : "warn",
    }
  }

  if (confidence < 52) {
    return {
      title: "Next best step: strengthen model confidence",
      body: `Confidence is ${confidence} because some sections are empty or aging. Filling gaps in the full model (or adding a life update) reduces false precision in evaluations.`,
      primaryHref: "/profile/edit",
      primaryLabel: "Edit full model",
      secondaryHref: "/updates/new",
      secondaryLabel: "Add an update",
      tone: "warn",
    }
  }

  if (updatesCount === 0) {
    return {
      title: "Next best step: log what changed",
      body: "You have no saved life updates yet. Even a short note after a real change helps the model track drift over time.",
      primaryHref: "/updates/new",
      primaryLabel: "Add your first update",
      secondaryHref: "/reviews/weekly",
      secondaryLabel: "Use weekly review instead",
      tone: "default",
    }
  }

  if (decisionsCount === 0) {
    return {
      title: "Next best step: run your first evaluation",
      body: "The model is in decent shape. Try scoring a real choice to see stability, capacity, and fragility in context.",
      primaryHref: "/decisions/new",
      primaryLabel: "Evaluate a decision",
      secondaryHref: "/dashboard",
      secondaryLabel: "Stay on dashboard",
      tone: "default",
    }
  }

  return {
    title: "Next best step: keep the loop going",
    body: "Cadence looks healthy. When something shifts, add an update or run another evaluation before you commit.",
    primaryHref: "/decisions/new",
    primaryLabel: "New evaluation",
    secondaryHref: "/updates/new",
    secondaryLabel: "Add update",
    tone: "default",
  }
}
