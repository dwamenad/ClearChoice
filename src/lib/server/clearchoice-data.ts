import { redirect } from "next/navigation"

import type { Prisma } from "@/generated/prisma/client"
import { buildLifeSnapshot, lifeProfileInclude } from "@/lib/clearchoice/profile"
import { evaluateDecision, calculateLifeModelScores } from "@/lib/clearchoice/scoring"
import type {
  DecisionInput,
  OnboardingInput,
  OutcomeReflectionInput,
  ParsedLifeUpdate,
  RiskProfileInput,
  SavedBaseViewInput,
  WeeklyReviewInput,
} from "@/lib/clearchoice/schemas"
import { prisma } from "@/lib/server/prisma"

function ensureDatabase() {
  if (!prisma) {
    throw new Error("DATABASE_URL is required for persistence features.")
  }

  return prisma
}

function jsonSafe<T>(value: T): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue
}

async function recalculateProfile(tx: Prisma.TransactionClient, lifeProfileId: string) {
  const profile = await tx.lifeProfile.findUniqueOrThrow({
    where: { id: lifeProfileId },
    include: lifeProfileInclude,
  })
  const scores = calculateLifeModelScores(profile)

  await tx.lifeProfile.update({
    where: { id: lifeProfileId },
    data: {
      lifeStabilityScore: scores.lifeStabilityScore,
      adaptiveCapacityScore: scores.adaptiveCapacityScore,
      modelConfidenceScore: scores.modelConfidenceScore,
      lastRecalculatedAt: new Date(),
    },
  })

  return { profile, scores }
}

export async function getLifeProfileForUser(userId: string) {
  if (!prisma) {
    return null
  }

  return prisma.lifeProfile.findUnique({
    where: { userId },
    include: lifeProfileInclude,
  })
}

export async function requireLifeProfileForUser(userId: string) {
  const profile = await getLifeProfileForUser(userId)

  if (!profile || !profile.onboardingCompletedAt) {
    redirect("/onboarding")
  }

  return profile
}

export async function saveOnboarding(userId: string, input: OnboardingInput) {
  const db = ensureDatabase()

  return db.$transaction(async (tx) => {
    const lifeProfile = await tx.lifeProfile.upsert({
      where: { userId },
      update: {
        displayName: input.displayName,
        onboardingCompletedAt: new Date(),
      },
      create: {
        userId,
        displayName: input.displayName,
        onboardingCompletedAt: new Date(),
      },
    })

    await tx.workProfile.upsert({
      where: { lifeProfileId: lifeProfile.id },
      update: {
        jobTitle: input.work.jobTitle,
        employmentType: input.work.employmentType,
        incomeSources: input.work.incomeSources,
        approximateIncome: input.work.approximateIncome,
        workHoursBand: input.work.workHoursBand,
        jobStability: input.work.jobStability,
        burnoutLevel: input.work.burnoutLevel,
        jobSatisfaction: input.work.jobSatisfaction,
        careerGoals: input.work.careerGoals,
        workFlexibility: input.work.workFlexibility,
      },
      create: {
        lifeProfileId: lifeProfile.id,
        jobTitle: input.work.jobTitle,
        employmentType: input.work.employmentType,
        incomeSources: input.work.incomeSources,
        approximateIncome: input.work.approximateIncome,
        workHoursBand: input.work.workHoursBand,
        jobStability: input.work.jobStability,
        burnoutLevel: input.work.burnoutLevel,
        jobSatisfaction: input.work.jobSatisfaction,
        careerGoals: input.work.careerGoals,
        workFlexibility: input.work.workFlexibility,
      },
    })

    await tx.financeProfile.upsert({
      where: { lifeProfileId: lifeProfile.id },
      update: {
        monthlyIncomeRange: input.finance.monthlyIncomeRange,
        monthlyFixedExpensesRange: input.finance.monthlyFixedExpensesRange,
        debtLevel: input.finance.debtLevel,
        savingsRange: input.finance.savingsRange,
        financialDependents: input.finance.financialDependents,
        financialStressLevel: input.finance.financialStressLevel,
        upcomingMajorExpenses: input.finance.upcomingMajorExpenses,
        overallSlack: input.finance.overallSlack,
      },
      create: {
        lifeProfileId: lifeProfile.id,
        monthlyIncomeRange: input.finance.monthlyIncomeRange,
        monthlyFixedExpensesRange: input.finance.monthlyFixedExpensesRange,
        debtLevel: input.finance.debtLevel,
        savingsRange: input.finance.savingsRange,
        financialDependents: input.finance.financialDependents,
        financialStressLevel: input.finance.financialStressLevel,
        upcomingMajorExpenses: input.finance.upcomingMajorExpenses,
        overallSlack: input.finance.overallSlack,
      },
    })

    await tx.relationshipProfile.upsert({
      where: { lifeProfileId: lifeProfile.id },
      update: {
        relationshipStatus: input.relationships.relationshipStatus,
        familyObligations: input.relationships.familyObligations,
        caregivingResponsibilities: input.relationships.caregivingResponsibilities,
        supportSystemStrength: input.relationships.supportSystemStrength,
        socialConnectedness: input.relationships.socialConnectedness,
        relationshipStrainLevel: input.relationships.relationshipStrainLevel,
        dependencySummary: input.relationships.dependencySummary,
      },
      create: {
        lifeProfileId: lifeProfile.id,
        relationshipStatus: input.relationships.relationshipStatus,
        familyObligations: input.relationships.familyObligations,
        caregivingResponsibilities: input.relationships.caregivingResponsibilities,
        supportSystemStrength: input.relationships.supportSystemStrength,
        socialConnectedness: input.relationships.socialConnectedness,
        relationshipStrainLevel: input.relationships.relationshipStrainLevel,
        dependencySummary: input.relationships.dependencySummary,
      },
    })

    await tx.healthRoutineProfile.upsert({
      where: { lifeProfileId: lifeProfile.id },
      update: {
        sleepQuality: input.health.sleepQuality,
        exerciseConsistency: input.health.exerciseConsistency,
        stressLevel: input.health.stressLevel,
        energyLevel: input.health.energyLevel,
        routineStability: input.health.routineStability,
        lifeStructure: input.health.lifeStructure,
      },
      create: {
        lifeProfileId: lifeProfile.id,
        sleepQuality: input.health.sleepQuality,
        exerciseConsistency: input.health.exerciseConsistency,
        stressLevel: input.health.stressLevel,
        energyLevel: input.health.energyLevel,
        routineStability: input.health.routineStability,
        lifeStructure: input.health.lifeStructure,
      },
    })

    await tx.goalProfile.upsert({
      where: { lifeProfileId: lifeProfile.id },
      update: {
        shortTermGoals: input.goals.shortTermGoals,
        longTermGoals: input.goals.longTermGoals,
        coreValues: input.goals.coreValues,
        nonNegotiables: input.goals.nonNegotiables,
      },
      create: {
        lifeProfileId: lifeProfile.id,
        shortTermGoals: input.goals.shortTermGoals,
        longTermGoals: input.goals.longTermGoals,
        coreValues: input.goals.coreValues,
        nonNegotiables: input.goals.nonNegotiables,
      },
    })

    await tx.behavioralTendenciesProfile.upsert({
      where: { lifeProfileId: lifeProfile.id },
      update: {
        overcommitment: input.tendencies.overcommitment,
        avoidHardDecisions: input.tendencies.avoidHardDecisions,
        impulsiveUnderStress: input.tendencies.impulsiveUnderStress,
        stayTooLong: input.tendencies.stayTooLong,
        prioritizeOthers: input.tendencies.prioritizeOthers,
        riskComfort: input.tendencies.riskComfort,
        underestimateTimeBurden: input.tendencies.underestimateTimeBurden,
      },
      create: {
        lifeProfileId: lifeProfile.id,
        overcommitment: input.tendencies.overcommitment,
        avoidHardDecisions: input.tendencies.avoidHardDecisions,
        impulsiveUnderStress: input.tendencies.impulsiveUnderStress,
        stayTooLong: input.tendencies.stayTooLong,
        prioritizeOthers: input.tendencies.prioritizeOthers,
        riskComfort: input.tendencies.riskComfort,
        underestimateTimeBurden: input.tendencies.underestimateTimeBurden,
      },
    })

    const { profile, scores } = await recalculateProfile(tx, lifeProfile.id)

    await tx.lifeSnapshot.create({
      data: {
        lifeProfileId: lifeProfile.id,
        snapshotType: "ONBOARDING",
        snapshotJson: jsonSafe(buildLifeSnapshot(profile)),
        scoreJson: jsonSafe(scores),
      },
    })

    return profile
  })
}

async function applySuggestedChange(
  tx: Prisma.TransactionClient,
  profileId: string,
  change: ParsedLifeUpdate["suggestedChanges"][number],
) {
  switch (change.field) {
    case "workProfile.jobTitle":
      await tx.workProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { jobTitle: String(change.nextValue) },
        create: { lifeProfileId: profileId, jobTitle: String(change.nextValue), careerGoals: [] },
      })
      break
    case "workProfile.jobStability":
      await tx.workProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { jobStability: Number(change.nextValue) },
        create: { lifeProfileId: profileId, jobStability: Number(change.nextValue), careerGoals: [] },
      })
      break
    case "workProfile.incomeSources":
      await tx.workProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { incomeSources: Number(change.nextValue) },
        create: { lifeProfileId: profileId, incomeSources: Number(change.nextValue), careerGoals: [] },
      })
      break
    case "financeProfile.monthlyFixedExpensesRange":
      await tx.financeProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { monthlyFixedExpensesRange: change.nextValue },
        create: { lifeProfileId: profileId, monthlyFixedExpensesRange: change.nextValue },
      })
      break
    case "financeProfile.overallSlack":
      await tx.financeProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { overallSlack: Number(change.nextValue) },
        create: { lifeProfileId: profileId, overallSlack: Number(change.nextValue) },
      })
      break
    case "financeProfile.debtLevel":
      await tx.financeProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { debtLevel: change.nextValue },
        create: { lifeProfileId: profileId, debtLevel: change.nextValue },
      })
      break
    case "financeProfile.financialDependents":
      await tx.financeProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { financialDependents: Number(change.nextValue) },
        create: { lifeProfileId: profileId, financialDependents: Number(change.nextValue) },
      })
      break
    case "relationshipProfile.relationshipStatus":
      await tx.relationshipProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { relationshipStatus: change.nextValue },
        create: { lifeProfileId: profileId, relationshipStatus: change.nextValue },
      })
      break
    case "relationshipProfile.socialConnectedness":
      await tx.relationshipProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { socialConnectedness: Number(change.nextValue) },
        create: { lifeProfileId: profileId, socialConnectedness: Number(change.nextValue) },
      })
      break
    case "relationshipProfile.relationshipStrainLevel":
      await tx.relationshipProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { relationshipStrainLevel: Number(change.nextValue) },
        create: { lifeProfileId: profileId, relationshipStrainLevel: Number(change.nextValue) },
      })
      break
    case "relationshipProfile.familyObligations":
      await tx.relationshipProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { familyObligations: Number(change.nextValue) },
        create: { lifeProfileId: profileId, familyObligations: Number(change.nextValue) },
      })
      break
    case "healthRoutineProfile.stressLevel":
      await tx.healthRoutineProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { stressLevel: Number(change.nextValue) },
        create: { lifeProfileId: profileId, stressLevel: Number(change.nextValue) },
      })
      break
    case "healthRoutineProfile.energyLevel":
      await tx.healthRoutineProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { energyLevel: Number(change.nextValue) },
        create: { lifeProfileId: profileId, energyLevel: Number(change.nextValue) },
      })
      break
    case "healthRoutineProfile.sleepQuality":
      await tx.healthRoutineProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { sleepQuality: Number(change.nextValue) },
        create: { lifeProfileId: profileId, sleepQuality: Number(change.nextValue) },
      })
      break
    case "healthRoutineProfile.routineStability":
      await tx.healthRoutineProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { routineStability: Number(change.nextValue) },
        create: { lifeProfileId: profileId, routineStability: Number(change.nextValue) },
      })
      break
    case "behavioralTendenciesProfile.overcommitment":
      await tx.behavioralTendenciesProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { overcommitment: Number(change.nextValue) },
        create: { lifeProfileId: profileId, overcommitment: Number(change.nextValue) },
      })
      break
    case "goalProfile.shortTermGoals":
      await tx.goalProfile.upsert({
        where: { lifeProfileId: profileId },
        update: { shortTermGoals: change.nextValue as string[] },
        create: { lifeProfileId: profileId, shortTermGoals: change.nextValue as string[], longTermGoals: [], coreValues: [], nonNegotiables: [] },
      })
      break
    default:
      break
  }
}

export async function saveConfirmedLifeUpdate(
  userId: string,
  parsed: ParsedLifeUpdate,
  kind: "MANUAL" | "REVIEW" = "MANUAL",
) {
  const db = ensureDatabase()

  return db.$transaction(async (tx) => {
    const lifeProfile = await tx.lifeProfile.findUniqueOrThrow({
      where: { userId },
    })

    for (const change of parsed.suggestedChanges) {
      await applySuggestedChange(tx, lifeProfile.id, change)
    }

    await tx.lifeUpdate.create({
      data: {
        lifeProfileId: lifeProfile.id,
        kind,
        rawInput: parsed.rawInput,
        parsedSummary: parsed.parsedSummary,
        detectedDomains: parsed.detectedDomains,
        suggestedChanges: jsonSafe(parsed.suggestedChanges),
        status: "CONFIRMED",
        userConfirmedAt: new Date(),
      },
    })

    const { profile, scores } = await recalculateProfile(tx, lifeProfile.id)

    await tx.lifeSnapshot.create({
      data: {
        lifeProfileId: lifeProfile.id,
        snapshotType: "MANUAL_REFRESH",
        snapshotJson: jsonSafe(buildLifeSnapshot(profile)),
        scoreJson: jsonSafe(scores),
      },
    })

    return profile
  })
}

function buildWeeklyReviewPayload(input: WeeklyReviewInput): ParsedLifeUpdate {
  const suggestedChanges: ParsedLifeUpdate["suggestedChanges"] = [
    {
      domain: "CAREER",
      field: "workProfile.burnoutLevel",
      label: "Weekly work pressure check",
      explanation: "Use this review to refresh current work pressure and overload.",
      nextValue: input.workPressure,
    },
    {
      domain: "MONEY",
      field: "financeProfile.financialStressLevel",
      label: "Weekly financial pressure check",
      explanation: "Use this review to refresh current financial pressure.",
      nextValue: input.financialPressure,
    },
    {
      domain: "RELATIONSHIP",
      field: "relationshipProfile.relationshipStrainLevel",
      label: "Weekly relationship strain check",
      explanation: "Use this review to refresh current relationship and family strain.",
      nextValue: input.relationshipStrain,
    },
    {
      domain: "HEALTH",
      field: "healthRoutineProfile.stressLevel",
      label: "Weekly stress check",
      explanation: "Use this review to refresh baseline stress load.",
      nextValue: input.stressLoad,
    },
    {
      domain: "HEALTH",
      field: "healthRoutineProfile.energyLevel",
      label: "Weekly energy check",
      explanation: "Use this review to refresh current energy level.",
      nextValue: input.energyLevel,
    },
    {
      domain: "RELATIONSHIP",
      field: "relationshipProfile.supportSystemStrength",
      label: "Weekly support check",
      explanation: "Use this review to refresh how strong your current backup support feels.",
      nextValue: input.supportStrength,
    },
  ]

  const summaryParts = [
    `Work pressure ${input.workPressure}/5`,
    `financial pressure ${input.financialPressure}/5`,
    `stress ${input.stressLoad}/5`,
    `energy ${input.energyLevel}/5`,
  ]

  if (input.concern) {
    summaryParts.push("new concern logged")
  }

  if (input.pendingDecision) {
    summaryParts.push("decision pending")
  }

  const notes = [
    input.wins ? `Wins: ${input.wins}` : null,
    input.concern ? `Concern: ${input.concern}` : null,
    input.pendingDecision ? `Pending decision: ${input.pendingDecision}` : null,
  ]
    .filter(Boolean)
    .join(" ")

  return {
    rawInput: `Weekly review. ${notes || "Routine model refresh."}`.trim(),
    parsedSummary: `Weekly review recorded: ${summaryParts.join(", ")}.`,
    detectedDomains: ["CAREER", "MONEY", "RELATIONSHIP", "HEALTH"],
    suggestedChanges,
    uncertainty: [],
  }
}

export async function saveWeeklyReview(userId: string, input: WeeklyReviewInput) {
  return saveConfirmedLifeUpdate(userId, buildWeeklyReviewPayload(input), "REVIEW")
}

export async function saveDecisionEvaluation(userId: string, input: DecisionInput) {
  const db = ensureDatabase()

  return db.$transaction(async (tx) => {
    const profile = await tx.lifeProfile.findUniqueOrThrow({
      where: { userId },
      include: lifeProfileInclude,
    })

    const evaluation = evaluateDecision(profile, input)

    const decision = await tx.decision.create({
      data: {
        lifeProfileId: profile.id,
        title: input.title,
        description: input.description,
        pros: input.pros,
        cons: input.cons,
        timeframe: input.timeframe,
        urgency: input.urgency,
        domainTags: input.domainTags,
        userNotes: input.userNotes ?? null,
      },
    })

    await tx.decisionAnalysis.create({
      data: {
        decisionId: decision.id,
        netAssessment: evaluation.netAssessment,
        summary: evaluation.summary,
        financialImpact: evaluation.financialImpact,
        workImpact: evaluation.workImpact,
        relationshipImpact: evaluation.relationshipImpact,
        healthImpact: evaluation.healthImpact,
        goalAlignmentImpact: evaluation.goalAlignmentImpact,
        fragilityImpact: evaluation.fragilityImpact,
        whatImproves: evaluation.whatImproves,
        moreFragile: evaluation.moreFragile,
        underestimated: evaluation.underestimated,
        saferConditions: evaluation.saferConditions,
        questionsToAnswer: evaluation.questionsToAnswer,
        factSignals: jsonSafe(evaluation.factSignals),
        inferredSignals: jsonSafe(evaluation.inferredSignals),
        uncertaintySignals: evaluation.uncertaintySignals,
      },
    })

    await tx.scoreBreakdown.create({
      data: {
        decisionId: decision.id,
        lifeStabilityScore: evaluation.lifeStabilityScore,
        adaptiveCapacityScore: evaluation.adaptiveCapacityScore,
        decisionFragilityScore: evaluation.decisionFragilityScore,
        goalAlignmentScore: evaluation.goalAlignmentScore,
        drivers: jsonSafe(evaluation.drivers),
      },
    })

    await tx.lifeSnapshot.create({
      data: {
        lifeProfileId: profile.id,
        decisionId: decision.id,
        snapshotType: "DECISION",
        snapshotJson: jsonSafe(buildLifeSnapshot(profile)),
        scoreJson: jsonSafe({
          lifeStabilityScore: evaluation.lifeStabilityScore,
          adaptiveCapacityScore: evaluation.adaptiveCapacityScore,
          decisionFragilityScore: evaluation.decisionFragilityScore,
          decisionFitScore: evaluation.decisionFitScore,
          goalAlignmentScore: evaluation.goalAlignmentScore,
          modelConfidenceScore: evaluation.modelConfidenceScore,
        }),
      },
    })

    return decision.id
  })
}

export async function updateRiskProfile(userId: string, input: RiskProfileInput) {
  const db = ensureDatabase()

  return db.$transaction(async (tx) => {
    const lifeProfile = await tx.lifeProfile.findUniqueOrThrow({
      where: { userId },
    })

    await tx.lifeProfile.update({
      where: { id: lifeProfile.id },
      data: {
        stabilityImportance: input.stabilityImportance,
        capacityImportance: input.capacityImportance,
        fragilityImportance: input.fragilityImportance,
      },
    })

    const { profile, scores } = await recalculateProfile(tx, lifeProfile.id)

    await tx.lifeSnapshot.create({
      data: {
        lifeProfileId: lifeProfile.id,
        snapshotType: "MANUAL_REFRESH",
        snapshotJson: jsonSafe(buildLifeSnapshot(profile)),
        scoreJson: jsonSafe(scores),
      },
    })

    return profile
  })
}

export async function saveSavedBaseView(userId: string, input: SavedBaseViewInput) {
  const db = ensureDatabase()

  const lifeProfile = await db.lifeProfile.findUniqueOrThrow({
    where: { userId },
  })

  return db.savedBaseView.upsert({
    where: {
      lifeProfileId_name: {
        lifeProfileId: lifeProfile.id,
        name: input.name,
      },
    },
    update: {
      view: input.view,
      filter: input.filter ?? null,
      domain: input.domain ?? null,
    },
    create: {
      lifeProfileId: lifeProfile.id,
      name: input.name,
      view: input.view,
      filter: input.filter ?? null,
      domain: input.domain ?? null,
    },
  })
}

export async function deleteSavedBaseView(userId: string, savedViewId: string) {
  const db = ensureDatabase()

  const savedView = await db.savedBaseView.findFirst({
    where: {
      id: savedViewId,
      lifeProfile: {
        userId,
      },
    },
  })

  if (savedView) {
    await db.savedBaseView.delete({
      where: { id: savedViewId },
    })
  }
}

export async function saveDecisionOutcome(userId: string, decisionId: string, input: OutcomeReflectionInput) {
  const db = ensureDatabase()

  const decision = await db.decision.findFirst({
    where: {
      id: decisionId,
      lifeProfile: {
        userId,
      },
    },
  })

  if (!decision) {
    throw new Error("Decision not found.")
  }

  await db.decision.update({
    where: { id: decisionId },
    data: {
      outcomeRating: input.outcomeRating,
      outcomeReflection: input.outcomeReflection,
      outcomeRecordedAt: new Date(),
    },
  })
}

export async function deleteDecision(userId: string, decisionId: string) {
  const db = ensureDatabase()

  const decision = await db.decision.findFirst({
    where: {
      id: decisionId,
      lifeProfile: {
        userId,
      },
    },
  })

  if (decision) {
    await db.decision.delete({ where: { id: decisionId } })
  }
}

export async function deleteLifeUpdate(userId: string, updateId: string) {
  const db = ensureDatabase()

  const update = await db.lifeUpdate.findFirst({
    where: {
      id: updateId,
      lifeProfile: {
        userId,
      },
    },
  })

  if (update) {
    await db.lifeUpdate.delete({ where: { id: updateId } })
  }
}

export async function resetLifeModel(userId: string) {
  const db = ensureDatabase()

  const profile = await db.lifeProfile.findUnique({
    where: { userId },
  })

  if (profile) {
    await db.lifeProfile.delete({ where: { id: profile.id } })
  }
}

export async function getDecisionForUser(userId: string, decisionId: string) {
  if (!prisma) {
    return null
  }

  return prisma.decision.findFirst({
    where: {
      id: decisionId,
      lifeProfile: {
        userId,
      },
    },
    include: {
      analysis: true,
      scoreBreakdown: true,
      snapshot: true,
    },
  })
}

export async function getLifeUpdateForUser(userId: string, updateId: string) {
  if (!prisma) {
    return null
  }

  return prisma.lifeUpdate.findFirst({
    where: {
      id: updateId,
      lifeProfile: {
        userId,
      },
    },
  })
}

const lifeProfileExportInclude = {
  user: {
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
    },
  },
  workProfile: true,
  financeProfile: true,
  relationshipProfile: true,
  healthRoutineProfile: true,
  goalProfile: true,
  behavioralTendenciesProfile: true,
  updates: {
    orderBy: { createdAt: "desc" as const },
  },
  decisions: {
    orderBy: { createdAt: "desc" as const },
    include: {
      analysis: true,
      scoreBreakdown: true,
      snapshot: true,
    },
  },
  savedBaseViews: {
    orderBy: { updatedAt: "desc" as const },
  },
  snapshots: {
    orderBy: { createdAt: "desc" as const },
  },
} satisfies Prisma.LifeProfileInclude

export async function getLifeProfileExportPayload(userId: string) {
  const db = ensureDatabase()

  return db.lifeProfile.findUnique({
    where: { userId },
    include: lifeProfileExportInclude,
  })
}
