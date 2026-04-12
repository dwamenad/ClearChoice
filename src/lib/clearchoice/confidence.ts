export type TimestampLike = Date | string | null | undefined

export type ConfidenceProfileLike = {
  workProfile?: { updatedAt?: TimestampLike } | null
  financeProfile?: { updatedAt?: TimestampLike } | null
  relationshipProfile?: { updatedAt?: TimestampLike } | null
  healthRoutineProfile?: { updatedAt?: TimestampLike } | null
  goalProfile?: { updatedAt?: TimestampLike } | null
  behavioralTendenciesProfile?: { updatedAt?: TimestampLike } | null
  updates: readonly { createdAt?: TimestampLike }[]
}

function toTimestamp(value: TimestampLike) {
  if (!value) return null

  if (value instanceof Date) {
    return value.getTime()
  }

  if (typeof value === "string") {
    const parsed = Date.parse(value)
    return Number.isNaN(parsed) ? null : parsed
  }

  return null
}

export function getAgeInDays(value: TimestampLike) {
  const timestamp = toTimestamp(value)

  if (timestamp === null) {
    return null
  }

  return Math.max(0, Math.round((Date.now() - timestamp) / 86_400_000))
}

export function getTimestampConfidenceScore(value: TimestampLike) {
  const ageInDays = getAgeInDays(value)

  if (ageInDays === null) {
    return 0.32
  }

  if (ageInDays <= 14) {
    return 1
  }

  if (ageInDays <= 45) {
    return 0.72
  }

  return 0.38
}

export function getRecencyState(value: TimestampLike) {
  const ageInDays = getAgeInDays(value)

  if (ageInDays === null) {
    return {
      label: "Missing",
      tone: "risk" as const,
      ageInDays: null,
      confidenceScore: 0.32,
    }
  }

  if (ageInDays <= 14) {
    return {
      label: "Fresh",
      tone: "good" as const,
      ageInDays,
      confidenceScore: 1,
    }
  }

  if (ageInDays <= 45) {
    return {
      label: "Aging",
      tone: "warn" as const,
      ageInDays,
      confidenceScore: 0.72,
    }
  }

  return {
    label: "Stale",
    tone: "risk" as const,
    ageInDays,
    confidenceScore: 0.38,
  }
}

export function calculateModelConfidence(profile: ConfidenceProfileLike) {
  const completenessScore =
    [
      profile.workProfile,
      profile.financeProfile,
      profile.relationshipProfile,
      profile.healthRoutineProfile,
      profile.goalProfile,
      profile.behavioralTendenciesProfile,
    ].filter(Boolean).length / 6

  const domainScores = [
    getTimestampConfidenceScore(profile.workProfile?.updatedAt),
    getTimestampConfidenceScore(profile.financeProfile?.updatedAt),
    getTimestampConfidenceScore(profile.relationshipProfile?.updatedAt),
    getTimestampConfidenceScore(profile.healthRoutineProfile?.updatedAt),
    getTimestampConfidenceScore(profile.goalProfile?.updatedAt),
    getTimestampConfidenceScore(profile.behavioralTendenciesProfile?.updatedAt),
  ]

  const averageDomainScore =
    domainScores.reduce((sum, score) => sum + score, 0) / domainScores.length
  const updatesScore = getTimestampConfidenceScore(profile.updates[0]?.createdAt)

  return Math.round(
    (completenessScore * 0.45 + averageDomainScore * 0.4 + updatesScore * 0.15) * 100,
  )
}

const domainExplainers: { key: keyof ConfidenceProfileLike; label: string }[] = [
  { key: "workProfile", label: "Work and career" },
  { key: "financeProfile", label: "Money and finances" },
  { key: "relationshipProfile", label: "Relationships and family" },
  { key: "healthRoutineProfile", label: "Health and routine" },
  { key: "goalProfile", label: "Goals and values" },
  { key: "behavioralTendenciesProfile", label: "Behavioral tendencies" },
]

/**
 * Human-readable factors behind model confidence (completeness, per-domain recency, life updates).
 */
export function explainModelConfidence(profile: ConfidenceProfileLike): string[] {
  const bullets: string[] = []

  const filled = domainExplainers.filter(({ key }) => Boolean(profile[key]))
  const missing = domainExplainers.filter(({ key }) => !profile[key])

  if (missing.length === 0) {
    bullets.push("All six model sections are filled in, which raises structural confidence.")
  } else if (filled.length === 0) {
    bullets.push("No domain sections are filled yet, so scores are mostly provisional.")
  } else {
    const names = missing.map((m) => m.label)
    const missingText =
      names.length <= 3 ? names.join(", ") : `${names.slice(0, 3).join(", ")}, and ${names.length - 3} more`
    bullets.push(`${filled.length} of 6 sections are filled. Completing ${missingText} would tighten the model.`)
  }

  for (const { key, label } of domainExplainers) {
    const slice = profile[key]
    if (!slice || typeof slice !== "object" || !("updatedAt" in slice)) continue
    const state = getRecencyState((slice as { updatedAt?: TimestampLike }).updatedAt)
    if (state.tone === "good") {
      bullets.push(`${label} data looks fresh (${state.label.toLowerCase()}).`)
    } else if (state.tone === "warn") {
      bullets.push(`${label} was last touched ${state.ageInDays ?? "?"} days ago (${state.label.toLowerCase()}).`)
    } else {
      bullets.push(
        `${label} is ${state.label.toLowerCase()} or missing a timestamp, so that slice weighs less confidently.`,
      )
    }
  }

  const updateState = getRecencyState(profile.updates[0]?.createdAt)
  if (profile.updates.length === 0) {
    bullets.push("No confirmed life updates yet, so drift between “big edits” is harder to see.")
  } else {
    bullets.push(
      `Most recent life update is ${updateState.label.toLowerCase()}${updateState.ageInDays != null ? ` (${updateState.ageInDays} days ago)` : ""}.`,
    )
  }

  return bullets
}
