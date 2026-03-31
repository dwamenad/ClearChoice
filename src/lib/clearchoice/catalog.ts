export const employmentTypeValues = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "SELF_EMPLOYED",
  "STUDENT",
  "BETWEEN_ROLES",
  "CAREGIVER",
  "OTHER",
] as const

export const incomeRangeValues = [
  "UNDER_2K",
  "FROM_2K_TO_4K",
  "FROM_4K_TO_7K",
  "FROM_7K_TO_12K",
  "ABOVE_12K",
  "VARIABLE",
] as const

export const expenseRangeValues = [
  "UNDER_1K",
  "FROM_1K_TO_2K",
  "FROM_2K_TO_4K",
  "FROM_4K_TO_6K",
  "ABOVE_6K",
] as const

export const debtRangeValues = ["NONE", "LOW", "MODERATE", "HIGH", "VERY_HIGH"] as const

export const savingsRangeValues = [
  "NONE",
  "UNDER_1K",
  "FROM_1K_TO_5K",
  "FROM_5K_TO_15K",
  "ABOVE_15K",
] as const

export const workHoursBandValues = [
  "UNDER_30",
  "FROM_30_TO_40",
  "FROM_41_TO_50",
  "FROM_51_TO_60",
  "ABOVE_60",
] as const

export const relationshipStatusValues = [
  "SINGLE",
  "DATING",
  "PARTNERED",
  "MARRIED",
  "SEPARATED",
  "COMPLICATED",
  "PREFER_NOT_TO_SAY",
] as const

export const coreValueValues = [
  "STABILITY",
  "GROWTH",
  "PEACE",
  "MONEY",
  "FAMILY",
  "HEALTH",
  "MEANING",
  "FREEDOM",
  "COMMUNITY",
  "CREATIVITY",
] as const

export const decisionDomainValues = [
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
] as const

export const decisionTimeframeValues = [
  "IMMEDIATE",
  "NEXT_3_MONTHS",
  "NEXT_12_MONTHS",
  "LONGER_TERM",
] as const

export const urgencyLevelValues = ["LOW", "MEDIUM", "HIGH"] as const

export const outcomeReflectionValues = [
  "BETTER_THAN_EXPECTED",
  "AS_EXPECTED",
  "WORSE_THAN_EXPECTED",
  "DIFFERENT_THAN_EXPECTED",
  "TOO_SOON_TO_TELL",
] as const

export type EmploymentTypeValue = (typeof employmentTypeValues)[number]
export type IncomeRangeValue = (typeof incomeRangeValues)[number]
export type ExpenseRangeValue = (typeof expenseRangeValues)[number]
export type DebtRangeValue = (typeof debtRangeValues)[number]
export type SavingsRangeValue = (typeof savingsRangeValues)[number]
export type WorkHoursBandValue = (typeof workHoursBandValues)[number]
export type RelationshipStatusValue = (typeof relationshipStatusValues)[number]
export type CoreValueValue = (typeof coreValueValues)[number]
export type DecisionDomainValue = (typeof decisionDomainValues)[number]
export type DecisionTimeframeValue = (typeof decisionTimeframeValues)[number]
export type UrgencyLevelValue = (typeof urgencyLevelValues)[number]
export type OutcomeReflectionValue = (typeof outcomeReflectionValues)[number]

export const employmentTypeLabels: Record<EmploymentTypeValue, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  SELF_EMPLOYED: "Self-employed",
  STUDENT: "Student",
  BETWEEN_ROLES: "Between roles",
  CAREGIVER: "Caregiver",
  OTHER: "Other",
}

export const incomeRangeLabels: Record<IncomeRangeValue, string> = {
  UNDER_2K: "Under $2k / month",
  FROM_2K_TO_4K: "$2k to $4k / month",
  FROM_4K_TO_7K: "$4k to $7k / month",
  FROM_7K_TO_12K: "$7k to $12k / month",
  ABOVE_12K: "$12k+ / month",
  VARIABLE: "Variable / hard to pin down",
}

export const expenseRangeLabels: Record<ExpenseRangeValue, string> = {
  UNDER_1K: "Under $1k / month",
  FROM_1K_TO_2K: "$1k to $2k / month",
  FROM_2K_TO_4K: "$2k to $4k / month",
  FROM_4K_TO_6K: "$4k to $6k / month",
  ABOVE_6K: "$6k+ / month",
}

export const debtRangeLabels: Record<DebtRangeValue, string> = {
  NONE: "No meaningful debt",
  LOW: "Low",
  MODERATE: "Moderate",
  HIGH: "High",
  VERY_HIGH: "Very high",
}

export const savingsRangeLabels: Record<SavingsRangeValue, string> = {
  NONE: "No real buffer",
  UNDER_1K: "Under $1k",
  FROM_1K_TO_5K: "$1k to $5k",
  FROM_5K_TO_15K: "$5k to $15k",
  ABOVE_15K: "$15k+",
}

export const workHoursBandLabels: Record<WorkHoursBandValue, string> = {
  UNDER_30: "Under 30 hours",
  FROM_30_TO_40: "30 to 40 hours",
  FROM_41_TO_50: "41 to 50 hours",
  FROM_51_TO_60: "51 to 60 hours",
  ABOVE_60: "60+ hours",
}

export const relationshipStatusLabels: Record<RelationshipStatusValue, string> = {
  SINGLE: "Single",
  DATING: "Dating",
  PARTNERED: "Partnered",
  MARRIED: "Married",
  SEPARATED: "Separated",
  COMPLICATED: "Complicated",
  PREFER_NOT_TO_SAY: "Prefer not to say",
}

export const coreValueLabels: Record<CoreValueValue, string> = {
  STABILITY: "Stability",
  GROWTH: "Growth",
  PEACE: "Peace",
  MONEY: "Money",
  FAMILY: "Family",
  HEALTH: "Health",
  MEANING: "Meaning",
  FREEDOM: "Freedom",
  COMMUNITY: "Community",
  CREATIVITY: "Creativity",
}

export const decisionDomainLabels: Record<DecisionDomainValue, string> = {
  CAREER: "Career",
  MONEY: "Money",
  RELATIONSHIP: "Relationship",
  FAMILY: "Family",
  HEALTH: "Health",
  HOUSING: "Housing",
  EDUCATION: "Education",
  SIDE_PROJECT: "Side project",
  LIFESTYLE: "Lifestyle",
  PURPOSE: "Purpose",
}

export const decisionTimeframeLabels: Record<DecisionTimeframeValue, string> = {
  IMMEDIATE: "Immediate",
  NEXT_3_MONTHS: "Next 3 months",
  NEXT_12_MONTHS: "Next 12 months",
  LONGER_TERM: "Longer-term",
}

export const urgencyLevelLabels: Record<UrgencyLevelValue, string> = {
  LOW: "Low urgency",
  MEDIUM: "Moderate urgency",
  HIGH: "High urgency",
}

export const outcomeReflectionLabels: Record<OutcomeReflectionValue, string> = {
  BETTER_THAN_EXPECTED: "Better than expected",
  AS_EXPECTED: "Mostly as expected",
  WORSE_THAN_EXPECTED: "Worse than expected",
  DIFFERENT_THAN_EXPECTED: "Different than expected",
  TOO_SOON_TO_TELL: "Too soon to tell",
}

export const sliderLabels: Record<number, string> = {
  1: "Very low",
  2: "Low",
  3: "Mixed",
  4: "High",
  5: "Very high",
}

export const sliderDescriptions: Record<number, string> = {
  1: "Structurally weak or currently strained",
  2: "Below your normal baseline",
  3: "Mixed or uncertain",
  4: "Mostly solid right now",
  5: "A clear source of stability or strength",
}

export const incomeRangeMidpoints: Record<IncomeRangeValue, number> = {
  UNDER_2K: 1500,
  FROM_2K_TO_4K: 3000,
  FROM_4K_TO_7K: 5500,
  FROM_7K_TO_12K: 9500,
  ABOVE_12K: 14000,
  VARIABLE: 4500,
}

export const expenseRangeMidpoints: Record<ExpenseRangeValue, number> = {
  UNDER_1K: 800,
  FROM_1K_TO_2K: 1500,
  FROM_2K_TO_4K: 3000,
  FROM_4K_TO_6K: 5000,
  ABOVE_6K: 7000,
}

export const debtRangeWeights: Record<DebtRangeValue, number> = {
  NONE: 5,
  LOW: 2,
  MODERATE: -4,
  HIGH: -10,
  VERY_HIGH: -16,
}

export const savingsRangeWeights: Record<SavingsRangeValue, number> = {
  NONE: -18,
  UNDER_1K: -10,
  FROM_1K_TO_5K: -2,
  FROM_5K_TO_15K: 10,
  ABOVE_15K: 18,
}

export const workHoursWeights: Record<WorkHoursBandValue, number> = {
  UNDER_30: 10,
  FROM_30_TO_40: 6,
  FROM_41_TO_50: 0,
  FROM_51_TO_60: -8,
  ABOVE_60: -16,
}

export const valueSensitiveDomains: Record<CoreValueValue, DecisionDomainValue[]> = {
  STABILITY: ["HOUSING", "MONEY", "CAREER"],
  GROWTH: ["CAREER", "EDUCATION", "SIDE_PROJECT", "PURPOSE"],
  PEACE: ["HEALTH", "RELATIONSHIP", "LIFESTYLE"],
  MONEY: ["MONEY", "CAREER", "HOUSING"],
  FAMILY: ["FAMILY", "RELATIONSHIP", "HOUSING"],
  HEALTH: ["HEALTH", "LIFESTYLE"],
  MEANING: ["PURPOSE", "CAREER", "EDUCATION"],
  FREEDOM: ["CAREER", "HOUSING", "LIFESTYLE"],
  COMMUNITY: ["RELATIONSHIP", "FAMILY", "PURPOSE"],
  CREATIVITY: ["SIDE_PROJECT", "PURPOSE", "CAREER"],
}

export function getSliderLabel(value: number) {
  return sliderLabels[value] ?? "Unknown"
}
