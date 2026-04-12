import { z } from "zod"

import {
  coreValueValues,
  decisionDomainValues,
  decisionTimeframeValues,
  employmentTypeValues,
  expenseRangeValues,
  incomeRangeValues,
  outcomeReflectionValues,
  relationshipStatusValues,
  savingsRangeValues,
  urgencyLevelValues,
  workHoursBandValues,
  debtRangeValues,
} from "@/lib/clearchoice/catalog"

const sliderSchema = z.number().int().min(1).max(5)
const importanceSchema = z.number().int().min(1).max(10)
const shortListSchema = z.array(z.string().trim().min(1)).max(3)
const openListSchema = z.array(z.string().trim().min(1)).max(6)
const baseViewSchema = z.enum(["decisions", "reviews", "stale", "risks"])

export const onboardingSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  work: z.object({
    jobTitle: z.string().trim().min(1).max(120),
    employmentType: z.enum(employmentTypeValues),
    incomeSources: z.number().int().min(1).max(6),
    approximateIncome: z.enum(incomeRangeValues),
    workHoursBand: z.enum(workHoursBandValues),
    jobStability: sliderSchema,
    burnoutLevel: sliderSchema,
    jobSatisfaction: sliderSchema,
    careerGoals: openListSchema.min(1).max(3),
    workFlexibility: sliderSchema,
  }),
  finance: z.object({
    monthlyIncomeRange: z.enum(incomeRangeValues),
    monthlyFixedExpensesRange: z.enum(expenseRangeValues),
    debtLevel: z.enum(debtRangeValues),
    savingsRange: z.enum(savingsRangeValues),
    financialDependents: z.number().int().min(0).max(8),
    financialStressLevel: sliderSchema,
    upcomingMajorExpenses: openListSchema.max(4),
    overallSlack: sliderSchema,
  }),
  relationships: z.object({
    relationshipStatus: z.enum(relationshipStatusValues),
    familyObligations: sliderSchema,
    caregivingResponsibilities: sliderSchema,
    supportSystemStrength: sliderSchema,
    socialConnectedness: sliderSchema,
    relationshipStrainLevel: sliderSchema,
    dependencySummary: z.string().trim().min(1).max(220),
  }),
  health: z.object({
    sleepQuality: sliderSchema,
    exerciseConsistency: sliderSchema,
    stressLevel: sliderSchema,
    energyLevel: sliderSchema,
    routineStability: sliderSchema,
    lifeStructure: sliderSchema,
  }),
  goals: z.object({
    shortTermGoals: shortListSchema.min(1),
    longTermGoals: shortListSchema.min(1),
    coreValues: z.array(z.enum(coreValueValues)).min(1).max(3),
    nonNegotiables: openListSchema.max(4),
  }),
  tendencies: z.object({
    overcommitment: sliderSchema,
    avoidHardDecisions: sliderSchema,
    impulsiveUnderStress: sliderSchema,
    stayTooLong: sliderSchema,
    prioritizeOthers: sliderSchema,
    riskComfort: sliderSchema,
    underestimateTimeBurden: sliderSchema,
  }),
})

export type OnboardingInput = z.infer<typeof onboardingSchema>

export const riskProfileSchema = z.object({
  stabilityImportance: importanceSchema,
  capacityImportance: importanceSchema,
  fragilityImportance: importanceSchema,
})

export type RiskProfileInput = z.infer<typeof riskProfileSchema>

export const savedBaseViewSchema = z.object({
  name: z.string().trim().min(2).max(48),
  view: baseViewSchema,
  filter: z.string().trim().max(24).nullable().optional(),
  domain: z.enum(decisionDomainValues).nullable().optional(),
})

export type SavedBaseViewInput = z.infer<typeof savedBaseViewSchema>

export const defaultOnboardingInput: OnboardingInput = {
  displayName: "",
  work: {
    jobTitle: "",
    employmentType: "FULL_TIME",
    incomeSources: 1,
    approximateIncome: "FROM_4K_TO_7K",
    workHoursBand: "FROM_30_TO_40",
    jobStability: 3,
    burnoutLevel: 3,
    jobSatisfaction: 3,
    careerGoals: [],
    workFlexibility: 3,
  },
  finance: {
    monthlyIncomeRange: "FROM_4K_TO_7K",
    monthlyFixedExpensesRange: "FROM_2K_TO_4K",
    debtLevel: "MODERATE",
    savingsRange: "FROM_1K_TO_5K",
    financialDependents: 0,
    financialStressLevel: 3,
    upcomingMajorExpenses: [],
    overallSlack: 3,
  },
  relationships: {
    relationshipStatus: "SINGLE",
    familyObligations: 2,
    caregivingResponsibilities: 1,
    supportSystemStrength: 3,
    socialConnectedness: 3,
    relationshipStrainLevel: 2,
    dependencySummary: "No major emotional or financial dependency strain right now.",
  },
  health: {
    sleepQuality: 3,
    exerciseConsistency: 3,
    stressLevel: 3,
    energyLevel: 3,
    routineStability: 3,
    lifeStructure: 3,
  },
  goals: {
    shortTermGoals: [],
    longTermGoals: [],
    coreValues: ["STABILITY", "HEALTH"],
    nonNegotiables: [],
  },
  tendencies: {
    overcommitment: 3,
    avoidHardDecisions: 3,
    impulsiveUnderStress: 3,
    stayTooLong: 3,
    prioritizeOthers: 3,
    riskComfort: 3,
    underestimateTimeBurden: 3,
  },
}

export const lifeUpdateDraftSchema = z.object({
  rawInput: z.string().trim().min(12).max(1200),
})

export const weeklyReviewSchema = z.object({
  workPressure: sliderSchema,
  financialPressure: sliderSchema,
  relationshipStrain: sliderSchema,
  stressLoad: sliderSchema,
  energyLevel: sliderSchema,
  supportStrength: sliderSchema,
  wins: z.string().trim().max(400).default(""),
  concern: z.string().trim().max(400).default(""),
  pendingDecision: z.string().trim().max(400).default(""),
})

export type WeeklyReviewInput = z.infer<typeof weeklyReviewSchema>

const suggestedChangeSchema = z.object({
  domain: z.enum(decisionDomainValues),
  field: z.string().min(1),
  label: z.string().min(1),
  explanation: z.string().min(1),
  nextValue: z.any(),
})

export const parsedLifeUpdateSchema = z.object({
  rawInput: z.string().min(1),
  parsedSummary: z.string().min(1),
  detectedDomains: z.array(z.enum(decisionDomainValues)).min(1),
  suggestedChanges: z.array(suggestedChangeSchema).min(1),
  uncertainty: z.array(z.string()),
})

export type ParsedLifeUpdate = z.infer<typeof parsedLifeUpdateSchema>

export const decisionInputSchema = z.object({
  title: z.string().trim().min(4).max(140),
  description: z.string().trim().min(12).max(2000),
  pros: openListSchema.max(5),
  cons: openListSchema.max(5),
  timeframe: z.enum(decisionTimeframeValues).nullable(),
  urgency: z.enum(urgencyLevelValues).nullable(),
  domainTags: z.array(z.enum(decisionDomainValues)).min(1).max(4),
  userNotes: z.string().trim().max(1200).nullable(),
})

export type DecisionInput = z.infer<typeof decisionInputSchema>

export const outcomeReflectionSchema = z.object({
  outcomeRating: z.enum(outcomeReflectionValues),
  outcomeReflection: z.string().trim().min(6).max(1200),
})

export type OutcomeReflectionInput = z.infer<typeof outcomeReflectionSchema>
