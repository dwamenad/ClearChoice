import { randomBytes, scryptSync } from "node:crypto"

import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "../src/generated/prisma/client"
import { buildLifeSnapshot, lifeProfileInclude } from "../src/lib/clearchoice/profile"
import { evaluateDecision, calculateLifeModelScores } from "../src/lib/clearchoice/scoring"
import type { DecisionInput } from "../src/lib/clearchoice/schemas"

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex")
  const key = scryptSync(password, salt, 64)
  return `${salt}:${key.toString("hex")}`
}

function jsonSafe<T>(value: T) {
  return JSON.parse(JSON.stringify(value))
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.info("Skipping seed because DATABASE_URL is not set.")
    return
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    }),
  })

  await prisma.user.deleteMany({
    where: {
      email: "demo@clearchoice.app",
    },
  })

  const user = await prisma.user.create({
    data: {
      email: "demo@clearchoice.app",
      name: "Maya Carter",
      passwordHash: hashPassword("demo12345"),
    },
  })

  const lifeProfile = await prisma.lifeProfile.create({
    data: {
      userId: user.id,
      displayName: "Maya",
      onboardingCompletedAt: new Date(),
      stabilityImportance: 8,
      capacityImportance: 5,
      fragilityImportance: 7,
      workProfile: {
        create: {
          jobTitle: "Research operations lead",
          employmentType: "FULL_TIME",
          incomeSources: 2,
          approximateIncome: "FROM_4K_TO_7K",
          workHoursBand: "FROM_41_TO_50",
          jobStability: 4,
          burnoutLevel: 4,
          jobSatisfaction: 3,
          careerGoals: [
            "Move into strategy work",
            "Protect energy while growing income",
            "Build a more portable career path",
          ],
          workFlexibility: 3,
        },
      },
      financeProfile: {
        create: {
          monthlyIncomeRange: "FROM_4K_TO_7K",
          monthlyFixedExpensesRange: "FROM_2K_TO_4K",
          debtLevel: "MODERATE",
          savingsRange: "FROM_1K_TO_5K",
          financialDependents: 1,
          financialStressLevel: 4,
          upcomingMajorExpenses: ["Lease renewal", "Family travel support"],
          overallSlack: 2,
        },
      },
      relationshipProfile: {
        create: {
          relationshipStatus: "PARTNERED",
          familyObligations: 4,
          caregivingResponsibilities: 2,
          supportSystemStrength: 3,
          socialConnectedness: 3,
          relationshipStrainLevel: 2,
          dependencySummary: "My younger sibling occasionally relies on me financially, and my partner depends on me for schedule coordination.",
        },
      },
      healthRoutineProfile: {
        create: {
          sleepQuality: 2,
          exerciseConsistency: 3,
          stressLevel: 4,
          energyLevel: 2,
          routineStability: 3,
          lifeStructure: 3,
        },
      },
      goalProfile: {
        create: {
          shortTermGoals: [
            "Stabilize finances over the next quarter",
            "Decide whether to move cities for work",
            "Reduce baseline stress",
          ],
          longTermGoals: [
            "Build a career with more autonomy",
            "Create a healthier weekly rhythm",
            "Support family without constant strain",
          ],
          coreValues: ["STABILITY", "GROWTH", "HEALTH"],
          nonNegotiables: [
            "Do not destroy sleep for more income",
            "Do not take on obligations without a buffer",
          ],
        },
      },
      behavioralTendenciesProfile: {
        create: {
          overcommitment: 4,
          avoidHardDecisions: 3,
          impulsiveUnderStress: 2,
          stayTooLong: 4,
          prioritizeOthers: 5,
          riskComfort: 3,
          underestimateTimeBurden: 4,
        },
      },
      savedBaseViews: {
        create: [
          {
            name: "Open career decisions",
            view: "decisions",
            filter: "open",
            domain: "CAREER",
          },
          {
            name: "Domains to refresh this week",
            view: "stale",
            filter: "warn",
          },
          {
            name: "Fragile money calls",
            view: "risks",
            filter: "fragility",
            domain: "MONEY",
          },
        ],
      },
    },
  })

  await prisma.lifeUpdate.createMany({
    data: [
      {
        lifeProfileId: lifeProfile.id,
        kind: "MANUAL",
        rawInput: "My rent increased and I have been sleeping poorly for the last few weeks.",
        parsedSummary: "Interpreted as higher fixed costs plus reduced sleep quality.",
        detectedDomains: ["MONEY", "HEALTH"],
        suggestedChanges: jsonSafe([
          {
            domain: "MONEY",
            field: "financeProfile.monthlyFixedExpensesRange",
            label: "Increase fixed expenses",
            explanation: "Housing costs rose.",
            nextValue: "FROM_4K_TO_6K",
          },
          {
            domain: "HEALTH",
            field: "healthRoutineProfile.sleepQuality",
            label: "Reduce sleep quality",
            explanation: "Sleep has been poor for several weeks.",
            nextValue: 2,
          },
        ]),
        status: "CONFIRMED",
        userConfirmedAt: new Date(),
      },
      {
        lifeProfileId: lifeProfile.id,
        kind: "MANUAL",
        rawInput: "I started taking on freelance strategy work on top of my main role.",
        parsedSummary: "Interpreted as an additional income source with a higher overcommitment risk.",
        detectedDomains: ["CAREER", "SIDE_PROJECT", "MONEY"],
        suggestedChanges: jsonSafe([
          {
            domain: "CAREER",
            field: "workProfile.incomeSources",
            label: "Increase income sources",
            explanation: "A freelance stream was added.",
            nextValue: 3,
          },
          {
            domain: "SIDE_PROJECT",
            field: "behavioralTendenciesProfile.overcommitment",
            label: "Increase overcommitment tendency",
            explanation: "Parallel work makes overscheduling more likely.",
            nextValue: 5,
          },
        ]),
        status: "CONFIRMED",
        userConfirmedAt: new Date(),
      },
      {
        lifeProfileId: lifeProfile.id,
        kind: "REVIEW",
        rawInput:
          "Weekly review. Wins: I protected one evening for rest. Concern: work pressure and money both felt tighter this week. Pending decision: whether to pursue the strategy role in another city.",
        parsedSummary:
          "Weekly review recorded: Work pressure 4/5, financial pressure 4/5, stress 4/5, energy 2/5, new concern logged, decision pending.",
        detectedDomains: ["CAREER", "MONEY", "RELATIONSHIP", "HEALTH"],
        suggestedChanges: jsonSafe([
          {
            domain: "CAREER",
            field: "workProfile.burnoutLevel",
            label: "Weekly work pressure check",
            explanation: "Use this review to refresh current work pressure and overload.",
            nextValue: 4,
          },
          {
            domain: "MONEY",
            field: "financeProfile.financialStressLevel",
            label: "Weekly financial pressure check",
            explanation: "Use this review to refresh current financial pressure.",
            nextValue: 4,
          },
          {
            domain: "RELATIONSHIP",
            field: "relationshipProfile.relationshipStrainLevel",
            label: "Weekly relationship strain check",
            explanation: "Use this review to refresh current relationship and family strain.",
            nextValue: 3,
          },
          {
            domain: "HEALTH",
            field: "healthRoutineProfile.stressLevel",
            label: "Weekly stress check",
            explanation: "Use this review to refresh baseline stress load.",
            nextValue: 4,
          },
          {
            domain: "HEALTH",
            field: "healthRoutineProfile.energyLevel",
            label: "Weekly energy check",
            explanation: "Use this review to refresh current energy level.",
            nextValue: 2,
          },
          {
            domain: "RELATIONSHIP",
            field: "relationshipProfile.supportSystemStrength",
            label: "Weekly support check",
            explanation: "Use this review to refresh how strong your current backup support feels.",
            nextValue: 3,
          },
        ]),
        status: "CONFIRMED",
        userConfirmedAt: new Date(),
      },
    ],
  })

  const hydrated = await prisma.lifeProfile.findUniqueOrThrow({
    where: { id: lifeProfile.id },
    include: lifeProfileInclude,
  })

  const scores = calculateLifeModelScores(hydrated)
  await prisma.lifeProfile.update({
    where: { id: hydrated.id },
    data: {
      lifeStabilityScore: scores.lifeStabilityScore,
      adaptiveCapacityScore: scores.adaptiveCapacityScore,
      modelConfidenceScore: scores.modelConfidenceScore,
      lastRecalculatedAt: new Date(),
    },
  })

  await prisma.lifeSnapshot.create({
    data: {
      lifeProfileId: hydrated.id,
      snapshotType: "ONBOARDING",
      snapshotJson: jsonSafe(buildLifeSnapshot(hydrated)),
      scoreJson: jsonSafe(scores),
    },
  })

  const decisions: DecisionInput[] = [
    {
      title: "Should I take the strategy role in another city?",
      description:
        "The role is more aligned with my long-term career goals and pays better, but it would require moving quickly and taking on higher housing costs before my current buffers are stronger.",
      pros: [
        "Better long-term trajectory",
        "More interesting work",
        "Higher income ceiling",
      ],
      cons: [
        "Would require a move within 2 months",
        "Higher cost of living",
        "Could increase stress while I am already tired",
      ],
      timeframe: "NEXT_3_MONTHS",
      urgency: "MEDIUM",
      domainTags: ["CAREER", "HOUSING", "MONEY"],
      userNotes: "I keep going back and forth because the role feels right but the timing does not.",
    },
    {
      title: "Should I help my family financially right now?",
      description:
        "My family needs support for the next few months. I want to help, but doing so would likely reduce my already thin buffer and make it harder to absorb my own costs.",
      pros: [
        "Would relieve immediate pressure for them",
        "Feels aligned with my sense of responsibility",
      ],
      cons: [
        "Would compress my own savings",
        "Could create recurring expectations",
        "Would reduce flexibility if work changes",
      ],
      timeframe: "IMMEDIATE",
      urgency: "HIGH",
      domainTags: ["FAMILY", "MONEY"],
      userNotes: "The guilt is real, which makes it hard to evaluate clearly.",
    },
  ]

  for (const input of decisions) {
    const analysis = evaluateDecision(hydrated, input)

    const decision = await prisma.decision.create({
      data: {
        lifeProfileId: hydrated.id,
        title: input.title,
        description: input.description,
        pros: input.pros,
        cons: input.cons,
        timeframe: input.timeframe,
        urgency: input.urgency,
        domainTags: input.domainTags,
        userNotes: input.userNotes,
      },
    })

    await prisma.decisionAnalysis.create({
      data: {
        decisionId: decision.id,
        netAssessment: analysis.netAssessment,
        summary: analysis.summary,
        financialImpact: analysis.financialImpact,
        workImpact: analysis.workImpact,
        relationshipImpact: analysis.relationshipImpact,
        healthImpact: analysis.healthImpact,
        goalAlignmentImpact: analysis.goalAlignmentImpact,
        fragilityImpact: analysis.fragilityImpact,
        whatImproves: analysis.whatImproves,
        moreFragile: analysis.moreFragile,
        underestimated: analysis.underestimated,
        saferConditions: analysis.saferConditions,
        questionsToAnswer: analysis.questionsToAnswer,
        factSignals: jsonSafe(analysis.factSignals),
        inferredSignals: jsonSafe(analysis.inferredSignals),
        uncertaintySignals: analysis.uncertaintySignals,
      },
    })

    await prisma.scoreBreakdown.create({
      data: {
        decisionId: decision.id,
        lifeStabilityScore: analysis.lifeStabilityScore,
        adaptiveCapacityScore: analysis.adaptiveCapacityScore,
        decisionFragilityScore: analysis.decisionFragilityScore,
        goalAlignmentScore: analysis.goalAlignmentScore,
        drivers: jsonSafe(analysis.drivers),
      },
    })

    await prisma.lifeSnapshot.create({
      data: {
        lifeProfileId: hydrated.id,
        decisionId: decision.id,
        snapshotType: "DECISION",
        snapshotJson: jsonSafe(buildLifeSnapshot(hydrated)),
        scoreJson: jsonSafe({
          lifeStabilityScore: analysis.lifeStabilityScore,
          adaptiveCapacityScore: analysis.adaptiveCapacityScore,
          decisionFragilityScore: analysis.decisionFragilityScore,
          goalAlignmentScore: analysis.goalAlignmentScore,
        }),
      },
    })
  }

  console.info("Seeded ClearChoice demo workspace.")
  await prisma.$disconnect()
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
