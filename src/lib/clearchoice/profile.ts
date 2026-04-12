import type { Prisma } from "@/generated/prisma/client"
import {
  coreValueLabels,
  decisionDomainLabels,
  expenseRangeLabels,
  getSliderLabel,
  incomeRangeLabels,
  relationshipStatusLabels,
  savingsRangeLabels,
  sliderDescriptions,
  workHoursBandLabels,
  debtRangeLabels,
} from "@/lib/clearchoice/catalog"
import {
  calculateModelConfidence as calculateModelConfidenceScore,
  getRecencyState as getProfileRecencyState,
} from "@/lib/clearchoice/confidence"
import { defaultOnboardingInput, type OnboardingInput } from "@/lib/clearchoice/schemas"
import type { ScoringProfileLike } from "@/lib/clearchoice/scoring"

export const lifeProfileInclude = {
  workProfile: true,
  financeProfile: true,
  relationshipProfile: true,
  healthRoutineProfile: true,
  goalProfile: true,
  behavioralTendenciesProfile: true,
  updates: {
    orderBy: { createdAt: "desc" as const },
    take: 40,
  },
  decisions: {
    orderBy: { createdAt: "desc" as const },
    take: 40,
    include: {
      analysis: true,
      scoreBreakdown: true,
    },
  },
  savedBaseViews: {
    orderBy: { updatedAt: "desc" as const },
    take: 12,
  },
  snapshots: {
    orderBy: { createdAt: "desc" as const },
    take: 6,
  },
} satisfies Prisma.LifeProfileInclude

export type LifeProfileRecord = Prisma.LifeProfileGetPayload<{
  include: typeof lifeProfileInclude
}>

type DomainSummary = {
  title: string
  summary: string
  status: string
  updatedAt: Date
}

export function describeDomainState(value: number) {
  return `${getSliderLabel(value)}. ${sliderDescriptions[value] ?? ""}`.trim()
}

export function summarizeWorkDomain(profile: LifeProfileRecord): DomainSummary {
  const work = profile.workProfile

  return {
    title: "Work and career",
    summary: work
      ? `${work.jobTitle || "Current role"} on a ${work.workHoursBand ? workHoursBandLabels[work.workHoursBand] : "custom"} schedule. Stability is ${getSliderLabel(work.jobStability).toLowerCase()} and burnout is ${getSliderLabel(work.burnoutLevel).toLowerCase()}.`
      : "Work profile has not been set up yet.",
    status: work ? describeDomainState(6 - work.burnoutLevel) : "Stale",
    updatedAt: work?.updatedAt ?? profile.updatedAt,
  }
}

export function summarizeFinanceDomain(profile: LifeProfileRecord): DomainSummary {
  const finance = profile.financeProfile

  return {
    title: "Finances",
    summary: finance
      ? `Income is ${finance.monthlyIncomeRange ? incomeRangeLabels[finance.monthlyIncomeRange] : "unset"}, fixed costs are ${finance.monthlyFixedExpensesRange ? expenseRangeLabels[finance.monthlyFixedExpensesRange] : "unset"}, savings sit at ${finance.savingsRange ? savingsRangeLabels[finance.savingsRange] : "unknown"}, and debt is ${finance.debtLevel ? debtRangeLabels[finance.debtLevel].toLowerCase() : "untracked"}.`
      : "Finance profile has not been set up yet.",
    status: finance ? describeDomainState(finance.overallSlack) : "Stale",
    updatedAt: finance?.updatedAt ?? profile.updatedAt,
  }
}

export function summarizeRelationshipDomain(profile: LifeProfileRecord): DomainSummary {
  const relationships = profile.relationshipProfile

  return {
    title: "Relationships and family",
    summary: relationships
      ? `${relationships.relationshipStatus ? relationshipStatusLabels[relationships.relationshipStatus] : "Current relationship context"} with support strength at ${getSliderLabel(relationships.supportSystemStrength).toLowerCase()} and strain at ${getSliderLabel(relationships.relationshipStrainLevel).toLowerCase()}.`
      : "Relationship and family context has not been set up yet.",
    status: relationships ? describeDomainState(relationships.supportSystemStrength) : "Stale",
    updatedAt: relationships?.updatedAt ?? profile.updatedAt,
  }
}

export function summarizeHealthDomain(profile: LifeProfileRecord): DomainSummary {
  const health = profile.healthRoutineProfile

  return {
    title: "Health and routine",
    summary: health
      ? `Sleep is ${getSliderLabel(health.sleepQuality).toLowerCase()}, stress is ${getSliderLabel(health.stressLevel).toLowerCase()}, and routine stability is ${getSliderLabel(health.routineStability).toLowerCase()}.`
      : "Health and routine context has not been set up yet.",
    status: health ? describeDomainState(health.energyLevel) : "Stale",
    updatedAt: health?.updatedAt ?? profile.updatedAt,
  }
}

export function summarizeGoalDomain(profile: LifeProfileRecord): DomainSummary {
  const goals = profile.goalProfile

  return {
    title: "Goals and values",
    summary: goals
      ? `Top values right now: ${goals.coreValues.map((value) => coreValueLabels[value]).join(", ")}. Short-term focus includes ${goals.shortTermGoals.slice(0, 2).join(" and ")}.`
      : "Goals and value priorities have not been set up yet.",
    status: goals ? "Actively modeled" : "Stale",
    updatedAt: goals?.updatedAt ?? profile.updatedAt,
  }
}

export function getDomainSummaries(profile: LifeProfileRecord) {
  return [
    summarizeWorkDomain(profile),
    summarizeFinanceDomain(profile),
    summarizeRelationshipDomain(profile),
    summarizeHealthDomain(profile),
    summarizeGoalDomain(profile),
  ]
}

export const domainStepMap = {
  "Work and career": "work",
  Finances: "finance",
  "Relationships and family": "relationships",
  "Health and routine": "health",
  "Goals and values": "goals",
} as const

export function getLatestProfileTimestamp(profile: LifeProfileRecord) {
  const timestamps = [
    profile.updatedAt,
    profile.workProfile?.updatedAt,
    profile.financeProfile?.updatedAt,
    profile.relationshipProfile?.updatedAt,
    profile.healthRoutineProfile?.updatedAt,
    profile.goalProfile?.updatedAt,
    profile.behavioralTendenciesProfile?.updatedAt,
    profile.updates[0]?.createdAt,
  ].filter((value): value is Date => value instanceof Date)

  return timestamps.reduce((latest, current) =>
    current > latest ? current : latest,
  profile.updatedAt)
}

export function getLatestWeeklyReview(profile: LifeProfileRecord) {
  return profile.updates.find((update) => update.kind === "REVIEW") ?? null
}

export function getModelConfidence(profile: LifeProfileRecord) {
  return calculateModelConfidenceScore(profile)
}

export const getRecencyState = getProfileRecencyState

export function listDecisionDomains(domains: readonly string[]) {
  return domains
    .map((domain) => decisionDomainLabels[domain as keyof typeof decisionDomainLabels] ?? domain)
    .join(", ")
}

export function buildLifeSnapshot(profile: LifeProfileRecord) {
  return {
    displayName: profile.displayName,
    stabilityImportance: profile.stabilityImportance,
    capacityImportance: profile.capacityImportance,
    fragilityImportance: profile.fragilityImportance,
    workProfile: profile.workProfile,
    financeProfile: profile.financeProfile,
    relationshipProfile: profile.relationshipProfile,
    healthRoutineProfile: profile.healthRoutineProfile,
    goalProfile: profile.goalProfile,
    behavioralTendenciesProfile: profile.behavioralTendenciesProfile,
    latestUpdates: profile.updates.slice(0, 5).map((update) => ({
      rawInput: update.rawInput,
      parsedSummary: update.parsedSummary,
      detectedDomains: update.detectedDomains,
      createdAt: update.createdAt,
    })),
  }
}

export function toScoringContextFromSnapshot(
  snapshotJson: unknown,
  scoreJson?: unknown,
): ScoringProfileLike | null {
  if (!snapshotJson || typeof snapshotJson !== "object") {
    return null
  }

  const snapshot = snapshotJson as Record<string, unknown>
  const scores =
    scoreJson && typeof scoreJson === "object"
      ? (scoreJson as Record<string, unknown>)
      : null

  return {
    modelConfidenceScore:
      typeof scores?.modelConfidenceScore === "number" ? scores.modelConfidenceScore : null,
    stabilityImportance:
      typeof snapshot.stabilityImportance === "number" ? snapshot.stabilityImportance : null,
    capacityImportance:
      typeof snapshot.capacityImportance === "number" ? snapshot.capacityImportance : null,
    fragilityImportance:
      typeof snapshot.fragilityImportance === "number" ? snapshot.fragilityImportance : null,
    workProfile:
      snapshot.workProfile && typeof snapshot.workProfile === "object"
        ? (snapshot.workProfile as ScoringProfileLike["workProfile"])
        : null,
    financeProfile:
      snapshot.financeProfile && typeof snapshot.financeProfile === "object"
        ? (snapshot.financeProfile as ScoringProfileLike["financeProfile"])
        : null,
    relationshipProfile:
      snapshot.relationshipProfile && typeof snapshot.relationshipProfile === "object"
        ? (snapshot.relationshipProfile as ScoringProfileLike["relationshipProfile"])
        : null,
    healthRoutineProfile:
      snapshot.healthRoutineProfile && typeof snapshot.healthRoutineProfile === "object"
        ? (snapshot.healthRoutineProfile as ScoringProfileLike["healthRoutineProfile"])
        : null,
    goalProfile:
      snapshot.goalProfile && typeof snapshot.goalProfile === "object"
        ? (snapshot.goalProfile as ScoringProfileLike["goalProfile"])
        : null,
    behavioralTendenciesProfile:
      snapshot.behavioralTendenciesProfile &&
      typeof snapshot.behavioralTendenciesProfile === "object"
        ? (snapshot.behavioralTendenciesProfile as ScoringProfileLike["behavioralTendenciesProfile"])
        : null,
    updates: Array.isArray(snapshot.latestUpdates) ? snapshot.latestUpdates : [],
  }
}

export function toOnboardingInput(profile: LifeProfileRecord): OnboardingInput {
  return {
    displayName: profile.displayName ?? defaultOnboardingInput.displayName,
    work: {
      jobTitle: profile.workProfile?.jobTitle ?? defaultOnboardingInput.work.jobTitle,
      employmentType:
        profile.workProfile?.employmentType ?? defaultOnboardingInput.work.employmentType,
      incomeSources:
        profile.workProfile?.incomeSources ?? defaultOnboardingInput.work.incomeSources,
      approximateIncome:
        profile.workProfile?.approximateIncome ?? defaultOnboardingInput.work.approximateIncome,
      workHoursBand:
        profile.workProfile?.workHoursBand ?? defaultOnboardingInput.work.workHoursBand,
      jobStability:
        profile.workProfile?.jobStability ?? defaultOnboardingInput.work.jobStability,
      burnoutLevel:
        profile.workProfile?.burnoutLevel ?? defaultOnboardingInput.work.burnoutLevel,
      jobSatisfaction:
        profile.workProfile?.jobSatisfaction ?? defaultOnboardingInput.work.jobSatisfaction,
      careerGoals:
        profile.workProfile?.careerGoals.length
          ? profile.workProfile.careerGoals
          : defaultOnboardingInput.work.careerGoals,
      workFlexibility:
        profile.workProfile?.workFlexibility ?? defaultOnboardingInput.work.workFlexibility,
    },
    finance: {
      monthlyIncomeRange:
        profile.financeProfile?.monthlyIncomeRange ??
        defaultOnboardingInput.finance.monthlyIncomeRange,
      monthlyFixedExpensesRange:
        profile.financeProfile?.monthlyFixedExpensesRange ??
        defaultOnboardingInput.finance.monthlyFixedExpensesRange,
      debtLevel: profile.financeProfile?.debtLevel ?? defaultOnboardingInput.finance.debtLevel,
      savingsRange:
        profile.financeProfile?.savingsRange ?? defaultOnboardingInput.finance.savingsRange,
      financialDependents:
        profile.financeProfile?.financialDependents ??
        defaultOnboardingInput.finance.financialDependents,
      financialStressLevel:
        profile.financeProfile?.financialStressLevel ??
        defaultOnboardingInput.finance.financialStressLevel,
      upcomingMajorExpenses:
        profile.financeProfile?.upcomingMajorExpenses.length
          ? profile.financeProfile.upcomingMajorExpenses
          : defaultOnboardingInput.finance.upcomingMajorExpenses,
      overallSlack:
        profile.financeProfile?.overallSlack ?? defaultOnboardingInput.finance.overallSlack,
    },
    relationships: {
      relationshipStatus:
        profile.relationshipProfile?.relationshipStatus ??
        defaultOnboardingInput.relationships.relationshipStatus,
      familyObligations:
        profile.relationshipProfile?.familyObligations ??
        defaultOnboardingInput.relationships.familyObligations,
      caregivingResponsibilities:
        profile.relationshipProfile?.caregivingResponsibilities ??
        defaultOnboardingInput.relationships.caregivingResponsibilities,
      supportSystemStrength:
        profile.relationshipProfile?.supportSystemStrength ??
        defaultOnboardingInput.relationships.supportSystemStrength,
      socialConnectedness:
        profile.relationshipProfile?.socialConnectedness ??
        defaultOnboardingInput.relationships.socialConnectedness,
      relationshipStrainLevel:
        profile.relationshipProfile?.relationshipStrainLevel ??
        defaultOnboardingInput.relationships.relationshipStrainLevel,
      dependencySummary:
        profile.relationshipProfile?.dependencySummary ??
        defaultOnboardingInput.relationships.dependencySummary,
    },
    health: {
      sleepQuality:
        profile.healthRoutineProfile?.sleepQuality ?? defaultOnboardingInput.health.sleepQuality,
      exerciseConsistency:
        profile.healthRoutineProfile?.exerciseConsistency ??
        defaultOnboardingInput.health.exerciseConsistency,
      stressLevel:
        profile.healthRoutineProfile?.stressLevel ?? defaultOnboardingInput.health.stressLevel,
      energyLevel:
        profile.healthRoutineProfile?.energyLevel ?? defaultOnboardingInput.health.energyLevel,
      routineStability:
        profile.healthRoutineProfile?.routineStability ??
        defaultOnboardingInput.health.routineStability,
      lifeStructure:
        profile.healthRoutineProfile?.lifeStructure ?? defaultOnboardingInput.health.lifeStructure,
    },
    goals: {
      shortTermGoals:
        profile.goalProfile?.shortTermGoals.length
          ? profile.goalProfile.shortTermGoals
          : defaultOnboardingInput.goals.shortTermGoals,
      longTermGoals:
        profile.goalProfile?.longTermGoals.length
          ? profile.goalProfile.longTermGoals
          : defaultOnboardingInput.goals.longTermGoals,
      coreValues:
        profile.goalProfile?.coreValues.length
          ? profile.goalProfile.coreValues
          : defaultOnboardingInput.goals.coreValues,
      nonNegotiables:
        profile.goalProfile?.nonNegotiables.length
          ? profile.goalProfile.nonNegotiables
          : defaultOnboardingInput.goals.nonNegotiables,
    },
    tendencies: {
      overcommitment:
        profile.behavioralTendenciesProfile?.overcommitment ??
        defaultOnboardingInput.tendencies.overcommitment,
      avoidHardDecisions:
        profile.behavioralTendenciesProfile?.avoidHardDecisions ??
        defaultOnboardingInput.tendencies.avoidHardDecisions,
      impulsiveUnderStress:
        profile.behavioralTendenciesProfile?.impulsiveUnderStress ??
        defaultOnboardingInput.tendencies.impulsiveUnderStress,
      stayTooLong:
        profile.behavioralTendenciesProfile?.stayTooLong ??
        defaultOnboardingInput.tendencies.stayTooLong,
      prioritizeOthers:
        profile.behavioralTendenciesProfile?.prioritizeOthers ??
        defaultOnboardingInput.tendencies.prioritizeOthers,
      riskComfort:
        profile.behavioralTendenciesProfile?.riskComfort ??
        defaultOnboardingInput.tendencies.riskComfort,
      underestimateTimeBurden:
        profile.behavioralTendenciesProfile?.underestimateTimeBurden ??
        defaultOnboardingInput.tendencies.underestimateTimeBurden,
    },
  }
}
