import { describe, expect, it } from "vitest"

import { explainModelConfidence } from "@/lib/clearchoice/confidence"
import { calculateDecisionFitScore, calculateLifeModelScores } from "@/lib/clearchoice/scoring"

describe("calculateLifeModelScores", () => {
  it("clamps scores for an empty shell profile", () => {
    const scores = calculateLifeModelScores({ updates: [] })
    expect(scores.lifeStabilityScore).toBeGreaterThanOrEqual(0)
    expect(scores.lifeStabilityScore).toBeLessThanOrEqual(100)
    expect(scores.adaptiveCapacityScore).toBeGreaterThanOrEqual(0)
    expect(scores.adaptiveCapacityScore).toBeLessThanOrEqual(100)
    expect(scores.modelConfidenceScore).toBeGreaterThanOrEqual(0)
    expect(scores.modelConfidenceScore).toBeLessThanOrEqual(100)
  })

  it("surfaces ordered drivers when work and finance are present", () => {
    const scores = calculateLifeModelScores({
      updates: [{ createdAt: new Date() }],
      workProfile: {
        jobStability: 5,
        burnoutLevel: 1,
        jobSatisfaction: 5,
        workFlexibility: 5,
        workHoursBand: "UNDER_30",
      },
      financeProfile: {
        monthlyIncomeRange: "FROM_7K_TO_12K",
        monthlyFixedExpensesRange: "FROM_1K_TO_2K",
        debtLevel: "NONE",
        savingsRange: "ABOVE_15K",
        financialDependents: 0,
        financialStressLevel: 2,
        overallSlack: 5,
      },
    })

    expect(scores.lifeStabilityDrivers.length).toBeGreaterThan(0)
    expect(scores.adaptiveCapacityDrivers.length).toBeGreaterThan(0)
    expect(scores.lifeStabilityDrivers[0]?.label.length).toBeGreaterThan(0)
  })
})

describe("calculateDecisionFitScore", () => {
  it("weights fragility when user prefers downside sensitivity", () => {
    const highFragility = calculateDecisionFitScore(
      { lifeStabilityScore: 70, adaptiveCapacityScore: 70, decisionFragilityScore: 80 },
      { stabilityImportance: 5, capacityImportance: 5, fragilityImportance: 9 },
    )
    const lowFragility = calculateDecisionFitScore(
      { lifeStabilityScore: 70, adaptiveCapacityScore: 70, decisionFragilityScore: 30 },
      { stabilityImportance: 5, capacityImportance: 5, fragilityImportance: 9 },
    )
    expect(lowFragility).toBeGreaterThan(highFragility)
  })
})

describe("explainModelConfidence", () => {
  it("returns bullets for a minimal profile", () => {
    const lines = explainModelConfidence({ updates: [] })
    expect(lines.length).toBeGreaterThanOrEqual(2)
    expect(lines.some((l) => l.toLowerCase().includes("update"))).toBe(true)
  })
})
