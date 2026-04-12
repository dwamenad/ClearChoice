import {
  coreValueLabels,
  valueSensitiveDomains,
  type CoreValueValue,
  type DecisionDomainValue,
} from "@/lib/clearchoice/catalog"

type DecisionLike = {
  id: string
  title: string
  domainTags: readonly DecisionDomainValue[]
  createdAt: Date
  analysis?: {
    summary?: string | null
    netAssessment?: string | null
  } | null
}

type UpdateLike = {
  id: string
  kind: "MANUAL" | "REVIEW"
  parsedSummary: string
  rawInput: string
  detectedDomains: readonly DecisionDomainValue[]
  createdAt: Date
}

type GoalProfileLike = {
  shortTermGoals: readonly string[]
  longTermGoals: readonly string[]
  coreValues: readonly CoreValueValue[]
  nonNegotiables: readonly string[]
}

type RelatedUpdate = {
  update: UpdateLike
  sharedDomains: DecisionDomainValue[]
  score: number
}

type RelatedDecision = {
  decision: DecisionLike
  sharedDomains: DecisionDomainValue[]
  score: number
}

type GoalBacklinks = {
  values: string[]
  shortTermGoals: string[]
  longTermGoals: string[]
  nonNegotiables: string[]
}

const domainKeywords: Record<DecisionDomainValue, string[]> = {
  CAREER: ["career", "job", "role", "work", "promotion", "freelance", "strategy"],
  MONEY: ["money", "finance", "financial", "debt", "savings", "income", "buffer", "rent", "cost"],
  RELATIONSHIP: ["relationship", "partner", "dating", "marriage", "connection", "support"],
  FAMILY: ["family", "parent", "sibling", "caregiving", "dependent", "home"],
  HEALTH: ["health", "stress", "sleep", "energy", "exercise", "recovery", "routine"],
  HOUSING: ["move", "housing", "apartment", "lease", "rent", "city", "home"],
  EDUCATION: ["school", "degree", "class", "education", "study", "tuition"],
  SIDE_PROJECT: ["side project", "project", "freelance", "build", "startup", "business"],
  LIFESTYLE: ["lifestyle", "schedule", "travel", "rhythm", "life"],
  PURPOSE: ["purpose", "meaning", "mission", "creative", "direction"],
}

function overlapDomains(
  left: readonly DecisionDomainValue[],
  right: readonly DecisionDomainValue[],
) {
  return left.filter((domain) => right.includes(domain))
}

function ageDeltaScore(days: number) {
  if (days <= 14) return 18
  if (days <= 30) return 10
  if (days <= 60) return 6
  if (days <= 120) return 2
  return 0
}

function lower(text: string) {
  return text.toLowerCase()
}

function goalMatchesDomain(goal: string, domains: readonly DecisionDomainValue[]) {
  const text = lower(goal)
  return domains.some((domain) => domainKeywords[domain].some((keyword) => text.includes(keyword)))
}

export function getRelatedUpdatesForDecision(
  decision: DecisionLike,
  updates: readonly UpdateLike[],
): RelatedUpdate[] {
  return updates
    .filter((update) => update.createdAt <= decision.createdAt)
    .map((update) => {
      const sharedDomains = overlapDomains(update.detectedDomains, decision.domainTags)
      const ageDays = Math.max(
        0,
        Math.round((decision.createdAt.getTime() - update.createdAt.getTime()) / 86_400_000),
      )
      const score =
        sharedDomains.length * 28 +
        ageDeltaScore(ageDays) +
        (update.kind === "REVIEW" ? 8 : 4)

      return {
        update,
        sharedDomains,
        score,
      }
    })
    .filter((item) => item.sharedDomains.length > 0 && item.score >= 20)
    .toSorted((left, right) => right.score - left.score)
    .slice(0, 4)
}

export function getRelatedDecisionsForUpdate(
  update: UpdateLike,
  decisions: readonly DecisionLike[],
): RelatedDecision[] {
  return decisions
    .map((decision) => {
      const sharedDomains = overlapDomains(update.detectedDomains, decision.domainTags)
      const ageDays = Math.abs(
        Math.round((decision.createdAt.getTime() - update.createdAt.getTime()) / 86_400_000),
      )
      const forwardBonus = decision.createdAt >= update.createdAt ? 8 : 0
      const score = sharedDomains.length * 28 + ageDeltaScore(ageDays) + forwardBonus

      return {
        decision,
        sharedDomains,
        score,
      }
    })
    .filter((item) => item.sharedDomains.length > 0 && item.score >= 20)
    .toSorted((left, right) => right.score - left.score)
    .slice(0, 5)
}

export function getGoalBacklinks(
  goalProfile: GoalProfileLike | null | undefined,
  domains: readonly DecisionDomainValue[],
): GoalBacklinks {
  if (!goalProfile) {
    return {
      values: [],
      shortTermGoals: [],
      longTermGoals: [],
      nonNegotiables: [],
    }
  }

  const values = goalProfile.coreValues
    .filter((value) => valueSensitiveDomains[value].some((domain) => domains.includes(domain)))
    .map((value) => coreValueLabels[value])

  const shortTermGoals = goalProfile.shortTermGoals.filter((goal) => goalMatchesDomain(goal, domains))
  const longTermGoals = goalProfile.longTermGoals.filter((goal) => goalMatchesDomain(goal, domains))
  const nonNegotiables = goalProfile.nonNegotiables.filter((goal) => goalMatchesDomain(goal, domains))

  return {
    values: values.slice(0, 3),
    shortTermGoals: (shortTermGoals.length ? shortTermGoals : goalProfile.shortTermGoals).slice(0, 3),
    longTermGoals: (longTermGoals.length ? longTermGoals : goalProfile.longTermGoals).slice(0, 3),
    nonNegotiables: nonNegotiables.slice(0, 3),
  }
}
