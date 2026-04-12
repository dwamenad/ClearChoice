import {
  type CoreValueValue,
  type DecisionDomainValue,
  type DebtRangeValue,
  type ExpenseRangeValue,
  type IncomeRangeValue,
  type SavingsRangeValue,
  type WorkHoursBandValue,
  expenseRangeValues,
  debtRangeWeights,
  expenseRangeMidpoints,
  incomeRangeMidpoints,
  incomeRangeValues,
  savingsRangeWeights,
  valueSensitiveDomains,
  workHoursWeights,
} from "@/lib/clearchoice/catalog"
import {
  calculateModelConfidence as calculateModelConfidenceScore,
  getRecencyState,
  type TimestampLike,
} from "@/lib/clearchoice/confidence"
import { describeRiskProfile, resolveRiskProfile } from "@/lib/clearchoice/risk-profile"
import type { DecisionInput } from "@/lib/clearchoice/schemas"

export type ScoreDriver = {
  label: string
  effect: "positive" | "negative" | "caution"
  reason: string
  delta: number
}

export type LifeModelScores = {
  lifeStabilityScore: number
  adaptiveCapacityScore: number
  modelConfidenceScore: number
  lifeStabilityDrivers: ScoreDriver[]
  adaptiveCapacityDrivers: ScoreDriver[]
}

export type DecisionEvaluation = {
  netAssessment: string
  summary: string
  lifeStabilityScore: number
  adaptiveCapacityScore: number
  modelConfidenceScore: number
  decisionFragilityScore: number
  decisionFitScore: number
  goalAlignmentScore: number
  financialImpact: string
  workImpact: string
  relationshipImpact: string
  healthImpact: string
  goalAlignmentImpact: string
  fragilityImpact: string
  whatImproves: string[]
  moreFragile: string[]
  underestimated: string[]
  saferConditions: string[]
  questionsToAnswer: string[]
  factSignals: string[]
  inferredSignals: string[]
  uncertaintySignals: string[]
  drivers: {
    lifeStability: ScoreDriver[]
    adaptiveCapacity: ScoreDriver[]
    fragility: ScoreDriver[]
    alignment: ScoreDriver[]
  }
}

export type ScoringProfileLike = {
  modelConfidenceScore?: number | null
  stabilityImportance?: number | null
  capacityImportance?: number | null
  fragilityImportance?: number | null
  workProfile?: {
    jobStability: number
    burnoutLevel: number
    jobSatisfaction: number
    workFlexibility: number
    workHoursBand?: WorkHoursBandValue | null
    updatedAt?: TimestampLike
  } | null
  financeProfile?: {
    monthlyIncomeRange?: IncomeRangeValue | null
    monthlyFixedExpensesRange?: ExpenseRangeValue | null
    debtLevel?: DebtRangeValue | null
    savingsRange?: SavingsRangeValue | null
    financialDependents: number
    financialStressLevel: number
    overallSlack: number
    updatedAt?: TimestampLike
  } | null
  relationshipProfile?: {
    supportSystemStrength: number
    relationshipStrainLevel: number
    socialConnectedness: number
    caregivingResponsibilities: number
    updatedAt?: TimestampLike
  } | null
  healthRoutineProfile?: {
    sleepQuality: number
    stressLevel: number
    energyLevel: number
    routineStability: number
    lifeStructure: number
    updatedAt?: TimestampLike
  } | null
  goalProfile?: {
    coreValues: readonly CoreValueValue[]
    updatedAt?: TimestampLike
  } | null
  behavioralTendenciesProfile?: {
    updatedAt?: TimestampLike
  } | null
  updates: readonly {
    createdAt?: TimestampLike
  }[]
}

export type DecisionScenarioInput = {
  incomeShockPercent: number
  costPressureShift: number
  stressShift: number
  supportShift: number
  timeDemandShift: number
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

function clampSliderValue(value: number) {
  return Math.max(1, Math.min(5, Math.round(value)))
}

function shiftOrderedValue<T>(
  current: T | null | undefined,
  order: readonly T[],
  delta: number,
  fallback: T,
) {
  const safeCurrent = current ?? fallback
  const index = order.indexOf(safeCurrent)
  const currentIndex = index === -1 ? order.indexOf(fallback) : index
  return order[Math.max(0, Math.min(order.length - 1, currentIndex + delta))]
}

function signedEffect(delta: number): ScoreDriver["effect"] {
  return delta >= 8 ? "positive" : delta <= -8 ? "negative" : "caution"
}

function addDriver(
  drivers: ScoreDriver[],
  label: string,
  delta: number,
  reason: string,
) {
  drivers.push({
    label,
    delta,
    reason,
    effect: signedEffect(delta),
  })
}

function currentMonthlySlack(profile: ScoringProfileLike) {
  const finance = profile.financeProfile

  if (!finance?.monthlyIncomeRange || !finance.monthlyFixedExpensesRange) {
    return 0
  }

  return (
    incomeRangeMidpoints[finance.monthlyIncomeRange] -
    expenseRangeMidpoints[finance.monthlyFixedExpensesRange]
  )
}

function savingsSignal(savingsRange: SavingsRangeValue | null | undefined) {
  return savingsRange ? savingsRangeWeights[savingsRange] : 0
}

function coreValuePenalty(values: readonly CoreValueValue[], domains: readonly DecisionDomainValue[]) {
  if (values.includes("STABILITY") && domains.some((domain) => ["HOUSING", "MONEY", "CAREER"].includes(domain))) {
    return 6
  }

  return 0
}

type DecisionFitInputs = Pick<
  DecisionEvaluation,
  "lifeStabilityScore" | "adaptiveCapacityScore" | "decisionFragilityScore"
>

function collectRelevantDomainStaleness(
  profile: ScoringProfileLike,
  domains: readonly DecisionDomainValue[],
) {
  const relevant = [
    {
      title: "work and career",
      updatedAt: profile.workProfile?.updatedAt,
      domains: ["CAREER", "SIDE_PROJECT", "EDUCATION", "PURPOSE"] as const,
    },
    {
      title: "finances",
      updatedAt: profile.financeProfile?.updatedAt,
      domains: ["MONEY", "HOUSING", "EDUCATION", "FAMILY", "SIDE_PROJECT"] as const,
    },
    {
      title: "relationships and family",
      updatedAt: profile.relationshipProfile?.updatedAt,
      domains: ["RELATIONSHIP", "FAMILY", "HOUSING"] as const,
    },
    {
      title: "health and routine",
      updatedAt: profile.healthRoutineProfile?.updatedAt,
      domains: ["HEALTH", "LIFESTYLE", "SIDE_PROJECT", "CAREER"] as const,
    },
    {
      title: "goals and values",
      updatedAt: profile.goalProfile?.updatedAt,
      domains: [
        "CAREER",
        "MONEY",
        "RELATIONSHIP",
        "FAMILY",
        "HEALTH",
        "HOUSING",
        "EDUCATION",
        "SIDE_PROJECT",
        "LIFESTYLE",
        "PURPOSE",
      ] as const,
    },
  ]

  return relevant
    .filter((item) => item.domains.some((domain) => domains.includes(domain)))
    .map((item) => ({
      title: item.title,
      recency: getRecencyState(item.updatedAt),
    }))
}

export function calculateDecisionFitScore(
  input: DecisionFitInputs,
  profile?: Pick<
    ScoringProfileLike,
    "stabilityImportance" | "capacityImportance" | "fragilityImportance"
  > | null,
) {
  const weights = resolveRiskProfile(profile).weights

  return clampScore(
    input.lifeStabilityScore * weights.stability +
      input.adaptiveCapacityScore * weights.capacity +
      (100 - input.decisionFragilityScore) * weights.fragility,
  )
}

export function calculateLifeModelScores(profile: ScoringProfileLike): LifeModelScores {
  const work = profile.workProfile
  const finance = profile.financeProfile
  const relationships = profile.relationshipProfile
  const health = profile.healthRoutineProfile

  const lifeStabilityDrivers: ScoreDriver[] = []
  const adaptiveCapacityDrivers: ScoreDriver[] = []

  let lifeStability = 56
  let adaptiveCapacity = 52

  const slack = currentMonthlySlack(profile)
  if (slack >= 3000) {
    lifeStability += 16
    adaptiveCapacity += 14
    addDriver(lifeStabilityDrivers, "Financial slack", 16, "Your current income and fixed costs leave meaningful room for error.")
    addDriver(adaptiveCapacityDrivers, "Financial slack", 14, "You have room to absorb short-term shocks without immediate compression.")
  } else if (slack >= 1200) {
    lifeStability += 8
    adaptiveCapacity += 7
    addDriver(lifeStabilityDrivers, "Financial slack", 8, "Your budget has some cushion, though not a large one.")
    addDriver(adaptiveCapacityDrivers, "Financial slack", 7, "There is some cash-flow room to absorb moderate change.")
  } else if (slack <= 400) {
    lifeStability -= 15
    adaptiveCapacity -= 17
    addDriver(lifeStabilityDrivers, "Tight monthly margin", -15, "Small remaining margin means disruptions are more likely to cascade.")
    addDriver(adaptiveCapacityDrivers, "Tight monthly margin", -17, "Limited slack makes any new demand harder to absorb.")
  }

  if (work) {
    const jobStabilityDelta = (work.jobStability - 3) * 6
    const satisfactionDelta = (work.jobSatisfaction - 3) * 3
    const burnoutDelta = (3 - work.burnoutLevel) * 7
    const flexibilityDelta = (work.workFlexibility - 3) * 5
    const hoursDelta = work.workHoursBand ? workHoursWeights[work.workHoursBand] : 0

    lifeStability += jobStabilityDelta + satisfactionDelta + burnoutDelta
    adaptiveCapacity += flexibilityDelta + burnoutDelta + hoursDelta / 2

    addDriver(lifeStabilityDrivers, "Job stability", jobStabilityDelta, "More stable work reduces structural volatility.")
    addDriver(lifeStabilityDrivers, "Burnout load", burnoutDelta, "Lower burnout leaves more capacity for change and recovery.")
    addDriver(adaptiveCapacityDrivers, "Work flexibility", flexibilityDelta, "Flexible work makes it easier to absorb uncertainty.")
    addDriver(adaptiveCapacityDrivers, "Time load", hoursDelta / 2, "Longer work weeks reduce the room available for new demands.")
  }

  if (finance) {
    const debtDelta = finance.debtLevel ? debtRangeWeights[finance.debtLevel] : 0
    const savingsDelta = finance.savingsRange ? savingsSignal(finance.savingsRange) : 0
    const dependentsDelta = Math.max(-14, finance.financialDependents * -4)
    const stressDelta = (3 - finance.financialStressLevel) * 6
    const slackDelta = (finance.overallSlack - 3) * 6

    lifeStability += debtDelta + savingsDelta / 2 + dependentsDelta + stressDelta + slackDelta
    adaptiveCapacity += savingsDelta + stressDelta + slackDelta + dependentsDelta / 2

    addDriver(lifeStabilityDrivers, "Debt pressure", debtDelta, "Debt reduces how much friction your current system can absorb.")
    addDriver(lifeStabilityDrivers, "Financial dependents", dependentsDelta, "More people depending on your income raises fragility.")
    addDriver(adaptiveCapacityDrivers, "Savings buffer", savingsDelta, "Savings are one of the clearest absorbers of change.")
    addDriver(adaptiveCapacityDrivers, "Financial stress", stressDelta, "Lower financial stress means more room to adapt instead of react.")
  }

  if (relationships) {
    const supportDelta = (relationships.supportSystemStrength - 3) * 7
    const strainDelta = (3 - relationships.relationshipStrainLevel) * 6
    const connectednessDelta = (relationships.socialConnectedness - 3) * 3
    const caregivingDelta = (1 - relationships.caregivingResponsibilities) * 4

    lifeStability += supportDelta + strainDelta + connectednessDelta + caregivingDelta
    adaptiveCapacity += supportDelta + connectednessDelta + caregivingDelta

    addDriver(lifeStabilityDrivers, "Support system", supportDelta, "A strong support system reduces the odds of isolated failure.")
    addDriver(lifeStabilityDrivers, "Relationship strain", strainDelta, "High strain makes other changes harder to contain.")
    addDriver(adaptiveCapacityDrivers, "Social support", supportDelta, "Reliable support makes transitions more survivable.")
  }

  if (health) {
    const sleepDelta = (health.sleepQuality - 3) * 5
    const stressDelta = (3 - health.stressLevel) * 7
    const energyDelta = (health.energyLevel - 3) * 5
    const routineDelta = (health.routineStability - 3) * 6
    const structureDelta = (health.lifeStructure - 3) * 4

    lifeStability += sleepDelta + stressDelta + routineDelta + structureDelta
    adaptiveCapacity += sleepDelta + stressDelta + energyDelta + routineDelta

    addDriver(lifeStabilityDrivers, "Routine stability", routineDelta, "Stable routines make disruption less likely to spread.")
    addDriver(lifeStabilityDrivers, "Stress load", stressDelta, "Lower stress means the rest of the system is less brittle.")
    addDriver(adaptiveCapacityDrivers, "Energy and sleep", sleepDelta + energyDelta, "Sleep and energy shape how much change you can metabolize.")
  }

  const modelConfidenceScore = calculateModelConfidenceScore(profile)

  return {
    lifeStabilityScore: clampScore(lifeStability),
    adaptiveCapacityScore: clampScore(adaptiveCapacity),
    modelConfidenceScore,
    lifeStabilityDrivers: lifeStabilityDrivers.toSorted((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 6),
    adaptiveCapacityDrivers: adaptiveCapacityDrivers.toSorted((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 6),
  }
}

type DecisionSignal = {
  growthPotential: number
  uncertainty: number
  financialDemand: number
  timeDemand: number
  socialRipples: number
  routineDisruption: number
  optionalityLoss: number
}

function inferDecisionSignals(
  input: DecisionInput,
  modifiers?: Partial<DecisionSignal>,
): DecisionSignal {
  const tags = new Set(input.domainTags)
  const text = `${input.title} ${input.description} ${input.pros.join(" ")} ${input.cons.join(" ")}`.toLowerCase()

  const signal: DecisionSignal = {
    growthPotential: 8,
    uncertainty: 12,
    financialDemand: 10,
    timeDemand: 10,
    socialRipples: 8,
    routineDisruption: 10,
    optionalityLoss: 8,
  }

  const add = (patch: Partial<DecisionSignal>) => {
    for (const [key, value] of Object.entries(patch)) {
      signal[key as keyof DecisionSignal] += value ?? 0
    }
  }

  if (tags.has("CAREER")) add({ growthPotential: 18, uncertainty: 12, timeDemand: 10 })
  if (tags.has("MONEY")) add({ financialDemand: 18, optionalityLoss: 8 })
  if (tags.has("RELATIONSHIP")) add({ socialRipples: 16, routineDisruption: 8, growthPotential: 10 })
  if (tags.has("FAMILY")) add({ socialRipples: 18, financialDemand: 10, optionalityLoss: 10 })
  if (tags.has("HEALTH")) add({ routineDisruption: 8, growthPotential: 14 })
  if (tags.has("HOUSING")) add({ financialDemand: 18, routineDisruption: 18, uncertainty: 10 })
  if (tags.has("EDUCATION")) add({ financialDemand: 16, timeDemand: 20, growthPotential: 18 })
  if (tags.has("SIDE_PROJECT")) add({ timeDemand: 18, uncertainty: 14, growthPotential: 16 })
  if (tags.has("LIFESTYLE")) add({ routineDisruption: 12, financialDemand: 8 })
  if (tags.has("PURPOSE")) add({ growthPotential: 14, uncertainty: 8 })

  if (text.includes("move")) add({ financialDemand: 10, routineDisruption: 12 })
  if (text.includes("job") || text.includes("role")) add({ uncertainty: 6, growthPotential: 8 })
  if (text.includes("school") || text.includes("degree")) add({ financialDemand: 8, timeDemand: 10 })
  if (text.includes("help my family") || text.includes("support my family")) add({ financialDemand: 14, socialRipples: 10 })
  if (text.includes("leave") || text.includes("quit")) add({ uncertainty: 12, optionalityLoss: 12 })
  if (text.includes("start dating") || text.includes("relationship")) add({ socialRipples: 12 })
  if (text.includes("side hustle") || text.includes("project")) add({ timeDemand: 14 })

  if (input.urgency === "HIGH") add({ uncertainty: 6, optionalityLoss: 4 })
  if (input.timeframe === "IMMEDIATE") add({ routineDisruption: 6, uncertainty: 4 })

  if (modifiers) {
    add(modifiers)
  }

  return signal
}

function assessDomainImpact(level: number, positiveLevel: number, positiveCopy: string, cautionCopy: string, riskCopy: string) {
  if (positiveLevel >= 18 && level <= 30) {
    return positiveCopy
  }

  if (level >= 58) {
    return riskCopy
  }

  return cautionCopy
}

function bucketShiftFromIncomeShock(percent: number) {
  if (percent <= -30) return -2
  if (percent <= -15) return -1
  if (percent >= 25) return 2
  if (percent >= 10) return 1
  return 0
}

function applyDecisionScenario(
  profile: ScoringProfileLike,
  scenario: DecisionScenarioInput,
) {
  const incomeShift = bucketShiftFromIncomeShock(scenario.incomeShockPercent)
  const slackShock =
    incomeShift +
    (scenario.costPressureShift >= 16 ? -2 : scenario.costPressureShift >= 8 ? -1 : 0)

  const simulatedProfile: ScoringProfileLike = {
    ...profile,
    workProfile: profile.workProfile
      ? {
          ...profile.workProfile,
          burnoutLevel: clampSliderValue(
            profile.workProfile.burnoutLevel + (scenario.timeDemandShift >= 12 ? 1 : 0),
          ),
          workFlexibility: clampSliderValue(
            profile.workProfile.workFlexibility - (scenario.timeDemandShift >= 16 ? 1 : 0),
          ),
        }
      : null,
    financeProfile: profile.financeProfile
      ? {
          ...profile.financeProfile,
          monthlyIncomeRange: shiftOrderedValue(
            profile.financeProfile.monthlyIncomeRange,
            incomeRangeValues,
            incomeShift,
            "FROM_4K_TO_7K",
          ),
          monthlyFixedExpensesRange: shiftOrderedValue(
            profile.financeProfile.monthlyFixedExpensesRange,
            expenseRangeValues,
            scenario.costPressureShift >= 18 ? 2 : scenario.costPressureShift >= 8 ? 1 : 0,
            "FROM_2K_TO_4K",
          ),
          overallSlack: clampSliderValue(profile.financeProfile.overallSlack + slackShock),
          financialStressLevel: clampSliderValue(
            profile.financeProfile.financialStressLevel -
              incomeShift +
              (scenario.costPressureShift >= 12 ? 1 : 0),
          ),
        }
      : null,
    relationshipProfile: profile.relationshipProfile
      ? {
          ...profile.relationshipProfile,
          supportSystemStrength: clampSliderValue(
            profile.relationshipProfile.supportSystemStrength + scenario.supportShift,
          ),
          socialConnectedness: clampSliderValue(
            profile.relationshipProfile.socialConnectedness + Math.sign(scenario.supportShift),
          ),
          relationshipStrainLevel: clampSliderValue(
            profile.relationshipProfile.relationshipStrainLevel -
              (scenario.supportShift > 0 ? 1 : scenario.supportShift < 0 ? -1 : 0),
          ),
        }
      : null,
    healthRoutineProfile: profile.healthRoutineProfile
      ? {
          ...profile.healthRoutineProfile,
          stressLevel: clampSliderValue(
            profile.healthRoutineProfile.stressLevel + scenario.stressShift,
          ),
          energyLevel: clampSliderValue(
            profile.healthRoutineProfile.energyLevel -
              scenario.stressShift -
              (scenario.timeDemandShift >= 12 ? 1 : 0),
          ),
          routineStability: clampSliderValue(
            profile.healthRoutineProfile.routineStability -
              Math.max(0, scenario.stressShift) -
              (scenario.timeDemandShift >= 16 ? 1 : 0),
          ),
          sleepQuality: clampSliderValue(
            profile.healthRoutineProfile.sleepQuality - Math.max(0, scenario.stressShift),
          ),
        }
      : null,
  }

  const signalModifiers: Partial<DecisionSignal> = {
    financialDemand: Math.round(scenario.costPressureShift * 0.8),
    optionalityLoss: Math.round(scenario.costPressureShift * 0.45),
    timeDemand: Math.round(scenario.timeDemandShift * 0.85),
    routineDisruption: Math.round(scenario.timeDemandShift * 0.6),
    uncertainty: scenario.incomeShockPercent <= -20 ? 6 : 0,
  }

  return { simulatedProfile, signalModifiers }
}

export function simulateDecisionScenario(
  profile: ScoringProfileLike,
  input: DecisionInput,
  scenario: DecisionScenarioInput,
) {
  const { simulatedProfile, signalModifiers } = applyDecisionScenario(profile, scenario)
  return evaluateDecision(simulatedProfile, input, signalModifiers)
}

export function evaluateDecision(
  profile: ScoringProfileLike,
  input: DecisionInput,
  signalModifiers?: Partial<DecisionSignal>,
): DecisionEvaluation {
  const lifeScores = calculateLifeModelScores(profile)
  const riskProfile = resolveRiskProfile(profile)
  const riskProfileDescription = describeRiskProfile(profile)
  const signals = inferDecisionSignals(input, signalModifiers)
  const finance = profile.financeProfile
  const relationships = profile.relationshipProfile
  const health = profile.healthRoutineProfile
  const work = profile.workProfile
  const goals = profile.goalProfile

  const fragilityDrivers: ScoreDriver[] = []
  const alignmentDrivers: ScoreDriver[] = []

  let fragility = 24
  fragility += Math.max(0, 60 - lifeScores.lifeStabilityScore) * 0.28
  fragility += Math.max(0, 55 - lifeScores.adaptiveCapacityScore) * 0.35
  fragility += signals.financialDemand * 0.45
  fragility += signals.timeDemand * 0.35
  fragility += signals.uncertainty * 0.38
  fragility += signals.socialRipples * 0.2
  fragility += signals.routineDisruption * 0.28
  fragility += signals.optionalityLoss * 0.28

  const relevantDomainStaleness = collectRelevantDomainStaleness(profile, input.domainTags)
  const stalenessPenalty = Math.min(
    14,
    relevantDomainStaleness.reduce((sum, domain) => {
      if (domain.recency.tone === "risk") {
        return sum + 7
      }

      if (domain.recency.tone === "warn") {
        return sum + 3
      }

      return sum
    }, 0),
  )

  if (stalenessPenalty > 0) {
    fragility += stalenessPenalty
    addDriver(
      fragilityDrivers,
      "Stale model areas",
      -stalenessPenalty,
      `Recent data is aging in ${relevantDomainStaleness
        .filter((domain) => domain.recency.tone !== "good")
        .map((domain) => domain.title)
        .join(", ")}, so the downside is harder to estimate cleanly.`,
    )
  }

  const slack = currentMonthlySlack(profile)
  if (slack <= 500 && signals.financialDemand >= 18) {
    fragility += 12
    addDriver(fragilityDrivers, "Thin financial buffer", -12, "This decision adds financial pressure while your current margin is already tight.")
  }

  if ((health?.stressLevel ?? 3) >= 4 && signals.timeDemand >= 18) {
    fragility += 10
    addDriver(fragilityDrivers, "High existing stress", -10, "New time demands land on top of an already stretched routine.")
  }

  if ((relationships?.supportSystemStrength ?? 3) <= 2 && signals.uncertainty >= 18) {
    fragility += 8
    addDriver(fragilityDrivers, "Weak support cover", -8, "Uncertainty is harder to absorb when backup is thin.")
  }

  if ((work?.workFlexibility ?? 3) <= 2 && signals.timeDemand >= 16) {
    fragility += 9
    addDriver(fragilityDrivers, "Low work flexibility", -9, "Your current work setup does not create much spare room.")
  }

  addDriver(fragilityDrivers, "Uncertainty load", -Math.round(signals.uncertainty * 0.38), "The decision introduces uncertainty that can cascade if other buffers are already thin.")
  addDriver(fragilityDrivers, "Time burden", -Math.round(signals.timeDemand * 0.35), "Time pressure is one of the clearest ways decisions destabilize routines.")
  addDriver(fragilityDrivers, "Financial compression", -Math.round(signals.financialDemand * 0.45), "Financial compression reduces optionality quickly.")

  let alignment = 54 + signals.growthPotential * 0.5
  if (goals) {
    const matchingCoreValues = goals.coreValues.filter((value) =>
      valueSensitiveDomains[value].some((domain) => input.domainTags.includes(domain)),
    )
    const mismatchPenalty = coreValuePenalty(goals.coreValues, input.domainTags)
    alignment += matchingCoreValues.length * 8 - mismatchPenalty

    if (matchingCoreValues.length > 0) {
      addDriver(alignmentDrivers, "Value alignment", matchingCoreValues.length * 8, `This decision touches values that currently matter: ${matchingCoreValues.join(", ").toLowerCase()}.`)
    }

    if (mismatchPenalty > 0) {
      addDriver(alignmentDrivers, "Stability conflict", -mismatchPenalty, "Your stated preference for stability makes this move more timing-sensitive.")
    }
  }

  if (input.pros.length > input.cons.length) {
    alignment += 4
    addDriver(alignmentDrivers, "User-stated upside", 4, "You articulated more upside than downside, which usually signals authentic pull.")
  }

  if (input.cons.length >= input.pros.length + 2) {
    alignment -= 6
    addDriver(alignmentDrivers, "User-stated friction", -6, "Your own notes already surface substantial downside.")
  }

  const decisionFragilityScore = clampScore(fragility)
  const goalAlignmentScore = clampScore(alignment)
  const decisionFitScore = calculateDecisionFitScore(
    {
      lifeStabilityScore: lifeScores.lifeStabilityScore,
      adaptiveCapacityScore: lifeScores.adaptiveCapacityScore,
      decisionFragilityScore,
    },
    profile,
  )

  const financialImpact = assessDomainImpact(
    Math.round(signals.financialDemand + Math.max(0, 1600 - slack) / 100),
    signals.growthPotential,
    "This could strengthen longer-term positioning without immediately compressing your finances.",
    "Financially workable, but only if it does not materially shrink your current buffer.",
    "Financially exposed. The move looks absorbable on paper, but your current slack is not wide enough for comfortable error."
  )

  const workImpact = assessDomainImpact(
    Math.round(signals.timeDemand + 10 - (work?.workFlexibility ?? 3) * 2),
    signals.growthPotential,
    "There is a plausible work upside here, especially if it improves trajectory or autonomy.",
    "Work impact is mixed. The upside exists, but it likely asks more of your current bandwidth.",
    "Work impact is risky right now. Time load and uncertainty are likely to collide with your current work structure."
  )

  const relationshipImpact = assessDomainImpact(
    Math.round(signals.socialRipples + (relationships?.relationshipStrainLevel ?? 3) * 4),
    signals.growthPotential,
    "Relationship and family impact looks manageable, with some upside if the decision increases support or alignment.",
    "This decision touches your relational system enough that clarity and communication matter before acting.",
    "Relationship and family effects are non-trivial. Existing obligations or strain mean this decision could create more friction than expected."
  )

  const healthImpact = assessDomainImpact(
    Math.round(signals.routineDisruption + (health?.stressLevel ?? 3) * 5 + ((health?.sleepQuality ?? 3) <= 2 ? 8 : 0)),
    signals.growthPotential,
    "Health and routine impact looks absorbable if the transition is paced carefully.",
    "The health impact is mixed. You likely have some room, but not enough to ignore recovery and routine protection.",
    "Health and routine impact is a real concern. Your current stress, sleep, or routine baseline makes this more fragile."
  )

  const goalAlignmentImpact =
    goalAlignmentScore >= 68
      ? "The decision has real alignment with what you say matters most right now."
      : goalAlignmentScore >= 48
        ? "The decision is directionally aligned, but the timing and structure are doing most of the work."
        : "The decision may satisfy an immediate desire without clearly serving your stated priorities."

  const fragilityImpact =
    decisionFragilityScore >= 70
      ? "Structurally fragile. This could trigger second-order problems because it pulls on several weak points at once."
      : decisionFragilityScore >= 50
        ? "Conditionally viable. The move is not obviously wrong, but it needs buffers or constraints to stay safe."
        : "Manageable. There is still risk, but your current life model suggests the system can likely absorb it."

  const whatImproves = [
    signals.growthPotential >= 18 ? "Longer-term growth or future positioning." : null,
    goalAlignmentScore >= 65 ? "Alignment with what matters most right now." : null,
    input.domainTags.includes("RELATIONSHIP") ? "Emotional connection or relational clarity." : null,
    input.domainTags.includes("CAREER") ? "Career trajectory or optional future earning power." : null,
    input.domainTags.includes("HEALTH") ? "Health-related quality of life." : null,
  ].filter(Boolean) as string[]

  const moreFragile = [
    signals.financialDemand >= 18 ? "Your cash buffer and short-term optionality." : null,
    signals.timeDemand >= 18 ? "Your schedule, recovery time, and follow-through capacity." : null,
    signals.socialRipples >= 18 ? "Existing family or relationship balances." : null,
    signals.routineDisruption >= 18 ? "Sleep, exercise, and routine stability." : null,
    signals.uncertainty >= 20 ? "Your ability to predict how the next few months will feel." : null,
  ].filter(Boolean) as string[]

  const underestimated = [
    signals.timeDemand >= 18 ? "The invisible time burden after the first wave of excitement." : null,
    signals.financialDemand >= 18 ? "How quickly optionality shrinks when a move has recurring costs." : null,
    (relationships?.supportSystemStrength ?? 3) <= 2 ? "How much harder uncertainty feels without strong backup." : null,
    (health?.stressLevel ?? 3) >= 4 ? "How existing stress amplifies normal decision friction." : null,
    input.urgency === "HIGH" ? "How urgency can make temporary pressure feel like permanent necessity." : null,
  ].filter(Boolean) as string[]

  const saferConditions = [
    slack <= 800 ? "Keep at least one to two months of cash-flow cushion before committing." : "Protect the buffer that is already working in your favor.",
    (health?.stressLevel ?? 3) >= 4 ? "Delay action until sleep and stress stabilize, or reduce parallel demands first." : null,
    signals.timeDemand >= 18 ? "Define what will be dropped or deferred if this goes ahead." : null,
    signals.financialDemand >= 18 ? "Model the downside case, not just the best case, before committing." : null,
    signals.socialRipples >= 16 ? "Talk to the people most affected before you rely on their support." : null,
  ].filter(Boolean) as string[]

  const questionsToAnswer = [
    signals.financialDemand >= 18 ? "If the cost ends up 20% higher than expected, what gets squeezed first?" : "What is the most likely point of friction in the first month?",
    signals.timeDemand >= 18 ? "What exactly gives way in your current routine to make room for this?" : "What would make this feel lighter instead of heavier?",
    signals.socialRipples >= 16 ? "Who else absorbs part of the impact if this goes badly?" : "Who else is directly affected, even if they are not deciding?",
    "What conditions would make this decision meaningfully safer than it is today?",
  ]

  const factSignals = [
    `Life Stability Score is ${lifeScores.lifeStabilityScore}.`,
    `Adaptive Capacity Score is ${lifeScores.adaptiveCapacityScore}.`,
    `Model confidence is ${lifeScores.modelConfidenceScore}.`,
    `Risk weighting is stability ${riskProfile.raw.stability}/10, adaptability ${riskProfile.raw.capacity}/10, fragility sensitivity ${riskProfile.raw.fragility}/10.`,
    work ? `Work flexibility is rated ${work.workFlexibility}/5 and burnout is ${work.burnoutLevel}/5.` : null,
    finance ? `Overall financial slack is rated ${finance.overallSlack}/5 with ${finance.financialDependents} financial dependents.` : null,
    health ? `Current stress is rated ${health.stressLevel}/5 and sleep quality ${health.sleepQuality}/5.` : null,
    relationships ? `Support system strength is ${relationships.supportSystemStrength}/5.` : null,
  ].filter(Boolean) as string[]

  const inferredSignals = [
    decisionFragilityScore >= 70 ? "The decision appears to stack uncertainty on top of existing strain, which raises cascade risk." : null,
    goalAlignmentScore >= 68 ? "There is a real strategic upside here if the timing is handled carefully." : null,
    goalAlignmentScore < 50 ? "The pull may be more emotional or situational than structurally aligned with your stated priorities." : null,
    signals.timeDemand >= 18 ? "Time burden is likely to be one of the hidden costs, even if the headline upside is real." : null,
    riskProfileDescription.title !== "Balanced weighting"
      ? `${riskProfileDescription.description} That changes how aggressively ClearChoice treats downside versus upside.`
      : null,
  ].filter(Boolean) as string[]

  const uncertaintySignals = [
    profile.updates.length === 0 ? "The model has no recent life updates yet, so recency confidence is limited." : null,
    !goals ? "Goal alignment is provisional because your values and non-negotiables are incomplete." : null,
    input.domainTags.length === 1 ? "This decision may touch more domains than you tagged explicitly." : null,
    relevantDomainStaleness.some((domain) => domain.recency.tone !== "good")
      ? `The ${relevantDomainStaleness
          .filter((domain) => domain.recency.tone !== "good")
          .map((domain) => `${domain.title} (${domain.recency.label.toLowerCase()})`)
          .join(", ")} portion of your model is not fresh, so this analysis is more provisional.`
      : null,
  ].filter(Boolean) as string[]

  const netAssessment =
    goalAlignmentScore >= 68 && decisionFitScore >= 70
      ? "High upside, manageable risk"
      : goalAlignmentScore >= 62 && decisionFitScore >= 55
        ? "Good long-term move, poor timing"
        : goalAlignmentScore < 55 && decisionFitScore < 48
          ? "Emotionally appealing but structurally fragile"
          : "Reasonable only if certain conditions are met"

  const summary =
    netAssessment === "High upside, manageable risk"
      ? "This move appears to fit your stated priorities and your current system looks stable enough to absorb it, provided the obvious downside is still checked."
      : netAssessment === "Good long-term move, poor timing"
        ? "The direction makes sense, but the current version competes with thin buffers or elevated stress. The move itself is not the problem; the timing is."
        : netAssessment === "Emotionally appealing but structurally fragile"
          ? "The decision may feel attractive because of what it promises, but your current life model suggests the surrounding system is too exposed to absorb the downside cleanly."
          : "This is not obviously wrong, but it becomes safer only if you create more room, more clarity, or more support before acting."

  return {
    netAssessment,
    summary,
    lifeStabilityScore: lifeScores.lifeStabilityScore,
    adaptiveCapacityScore: lifeScores.adaptiveCapacityScore,
    modelConfidenceScore: lifeScores.modelConfidenceScore,
    decisionFragilityScore,
    decisionFitScore,
    goalAlignmentScore,
    financialImpact,
    workImpact,
    relationshipImpact,
    healthImpact,
    goalAlignmentImpact,
    fragilityImpact,
    whatImproves,
    moreFragile,
    underestimated,
    saferConditions,
    questionsToAnswer,
    factSignals,
    inferredSignals,
    uncertaintySignals,
    drivers: {
      lifeStability: lifeScores.lifeStabilityDrivers,
      adaptiveCapacity: lifeScores.adaptiveCapacityDrivers,
      fragility: fragilityDrivers.toSorted((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 6),
      alignment: alignmentDrivers.toSorted((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 5),
    },
  }
}
