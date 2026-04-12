export type RiskProfileInput = {
  stabilityImportance?: number | null
  capacityImportance?: number | null
  fragilityImportance?: number | null
}

export type NormalizedRiskProfile = {
  raw: {
    stability: number
    capacity: number
    fragility: number
  }
  weights: {
    stability: number
    capacity: number
    fragility: number
  }
}

function clampImportance(value: number | null | undefined) {
  return Math.max(1, Math.min(10, Math.round(value ?? 5)))
}

export function resolveRiskProfile(input?: RiskProfileInput | null): NormalizedRiskProfile {
  const raw = {
    stability: clampImportance(input?.stabilityImportance),
    capacity: clampImportance(input?.capacityImportance),
    fragility: clampImportance(input?.fragilityImportance),
  }
  const total = raw.stability + raw.capacity + raw.fragility

  return {
    raw,
    weights: {
      stability: raw.stability / total,
      capacity: raw.capacity / total,
      fragility: raw.fragility / total,
    },
  }
}

export function describeRiskProfile(input?: RiskProfileInput | null) {
  const profile = resolveRiskProfile(input)
  const ranked = [
    {
      key: "stability",
      label: "stability",
      value: profile.raw.stability,
    },
    {
      key: "capacity",
      label: "adaptability",
      value: profile.raw.capacity,
    },
    {
      key: "fragility",
      label: "fragility sensitivity",
      value: profile.raw.fragility,
    },
  ].toSorted((left, right) => right.value - left.value)

  const [first, second] = ranked
  const balanced = first.value - second.value <= 1

  if (balanced) {
    return {
      title: "Balanced weighting",
      description:
        "You are treating stability, adaptability, and downside risk as roughly equal inputs.",
      dominantKey: first.key,
    }
  }

  if (first.key === "stability") {
    return {
      title: "Stability-first weighting",
      description:
        "The engine will lean more conservative when a decision threatens structural steadiness.",
      dominantKey: first.key,
    }
  }

  if (first.key === "capacity") {
    return {
      title: "Adaptability-forward weighting",
      description:
        "The engine will give more credit to resilience and room to pivot when evaluating change.",
      dominantKey: first.key,
    }
  }

  return {
    title: "Risk-sensitive weighting",
    description:
      "The engine will punish cascading downside more heavily when uncertainty and compression stack up.",
    dominantKey: first.key,
  }
}
