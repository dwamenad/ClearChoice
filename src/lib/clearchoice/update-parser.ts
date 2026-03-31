import type { LifeProfileRecord } from "@/lib/clearchoice/profile"
import { parsedLifeUpdateSchema, type ParsedLifeUpdate } from "@/lib/clearchoice/schemas"
import type {
  DebtRangeValue,
  ExpenseRangeValue,
  RelationshipStatusValue,
} from "@/lib/clearchoice/catalog"

function clampSlider(value: number) {
  return Math.max(1, Math.min(5, value))
}

function nextExpenseRange(range?: ExpenseRangeValue | null): ExpenseRangeValue {
  const order: ExpenseRangeValue[] = [
    "UNDER_1K",
    "FROM_1K_TO_2K",
    "FROM_2K_TO_4K",
    "FROM_4K_TO_6K",
    "ABOVE_6K",
  ]

  const index = order.indexOf(range ?? "FROM_2K_TO_4K")
  return order[Math.min(order.length - 1, index + 1)]
}

function lowerDebtRange(range?: DebtRangeValue | null): DebtRangeValue {
  const order: DebtRangeValue[] = ["NONE", "LOW", "MODERATE", "HIGH", "VERY_HIGH"]
  const index = order.indexOf(range ?? "MODERATE")
  return order[Math.max(0, index - 1)]
}

function guessRelationshipStatus(text: string): RelationshipStatusValue {
  if (text.includes("dating")) return "DATING"
  if (text.includes("partner")) return "PARTNERED"
  if (text.includes("married")) return "MARRIED"
  return "DATING"
}

function extractJobTitle(text: string) {
  const match = text.match(/(?:new job|started|accepted|got)\s+(?:a\s+)?(?:new\s+)?(?:job\s+)?(?:as\s+)?([a-z0-9 ,/&-]+)/i)
  return match?.[1]?.trim().replace(/[.]+$/, "")
}

export function parseLifeUpdate(rawInput: string, profile: LifeProfileRecord): ParsedLifeUpdate {
  const text = rawInput.trim()
  const normalized = text.toLowerCase()
  const suggestions: ParsedLifeUpdate["suggestedChanges"] = []
  const domains = new Set<ParsedLifeUpdate["detectedDomains"][number]>()
  const uncertainty: string[] = []

  const pushChange = (change: ParsedLifeUpdate["suggestedChanges"][number]) => {
    suggestions.push(change)
    domains.add(change.domain)
  }

  if (/(new job|accepted a role|started .* job|got a new job|promoted)/i.test(text)) {
    const inferredTitle = extractJobTitle(text)
    pushChange({
      domain: "CAREER",
      field: "workProfile.jobTitle",
      label: "Update job title",
      explanation: inferredTitle
        ? `The update sounds like a role change into "${inferredTitle}".`
        : "The update sounds like a role change, but the exact title may need correction.",
      nextValue: inferredTitle ?? "New role",
    })
    pushChange({
      domain: "CAREER",
      field: "workProfile.jobStability",
      label: "Revisit job stability",
      explanation: "A new role usually changes how stable or predictable work feels in the short term.",
      nextValue: clampSlider((profile.workProfile?.jobStability ?? 3) - 1),
    })
  }

  if (/(rent increased|rent went up|higher rent|rent is now)/i.test(text)) {
    pushChange({
      domain: "MONEY",
      field: "financeProfile.monthlyFixedExpensesRange",
      label: "Increase fixed expense range",
      explanation: "The update explicitly points to higher recurring housing costs.",
      nextValue: nextExpenseRange(profile.financeProfile?.monthlyFixedExpensesRange),
    })
    pushChange({
      domain: "MONEY",
      field: "financeProfile.overallSlack",
      label: "Reduce financial slack",
      explanation: "Higher rent normally compresses the spare room in the monthly system.",
      nextValue: clampSlider((profile.financeProfile?.overallSlack ?? 3) - 1),
    })
  }

  if (/(started dating|seeing someone|new relationship|met someone)/i.test(text)) {
    pushChange({
      domain: "RELATIONSHIP",
      field: "relationshipProfile.relationshipStatus",
      label: "Update relationship status",
      explanation: "The update suggests a new relational commitment or dating context.",
      nextValue: guessRelationshipStatus(normalized),
    })
    pushChange({
      domain: "RELATIONSHIP",
      field: "relationshipProfile.socialConnectedness",
      label: "Increase social connectedness",
      explanation: "A new relationship often changes how socially connected and emotionally resourced life feels.",
      nextValue: clampSlider((profile.relationshipProfile?.socialConnectedness ?? 3) + 1),
    })
  }

  if (/(relationship.*strain|under strain|fighting|constant conflict|tension at home)/i.test(text)) {
    pushChange({
      domain: "RELATIONSHIP",
      field: "relationshipProfile.relationshipStrainLevel",
      label: "Increase relationship strain",
      explanation: "The update sounds like sustained interpersonal stress rather than a one-off issue.",
      nextValue: clampSlider((profile.relationshipProfile?.relationshipStrainLevel ?? 2) + 1),
    })
  }

  if (/(stress has been high|very stressed|burned out|overwhelmed|stressful)/i.test(text)) {
    pushChange({
      domain: "HEALTH",
      field: "healthRoutineProfile.stressLevel",
      label: "Increase stress level",
      explanation: "The update points to elevated stress rather than neutral background noise.",
      nextValue: clampSlider((profile.healthRoutineProfile?.stressLevel ?? 3) + 1),
    })
    pushChange({
      domain: "HEALTH",
      field: "healthRoutineProfile.energyLevel",
      label: "Reduce energy level",
      explanation: "High sustained stress often reduces available energy and recovery capacity.",
      nextValue: clampSlider((profile.healthRoutineProfile?.energyLevel ?? 3) - 1),
    })
  }

  if (/(paid off.*debt|cleared.*debt|finished paying off)/i.test(text)) {
    pushChange({
      domain: "MONEY",
      field: "financeProfile.debtLevel",
      label: "Reduce debt level",
      explanation: "The update suggests a real improvement in debt burden.",
      nextValue: lowerDebtRange(profile.financeProfile?.debtLevel),
    })
    pushChange({
      domain: "MONEY",
      field: "financeProfile.overallSlack",
      label: "Increase financial slack",
      explanation: "Paying off debt often frees monthly capacity and lowers background pressure.",
      nextValue: clampSlider((profile.financeProfile?.overallSlack ?? 3) + 1),
    })
  }

  if (/(family.*depends on me more|supporting my family|sending money home|care for my parent)/i.test(text)) {
    pushChange({
      domain: "FAMILY",
      field: "financeProfile.financialDependents",
      label: "Increase financial dependents",
      explanation: "The update implies a higher financial burden connected to family obligations.",
      nextValue: Math.min(8, (profile.financeProfile?.financialDependents ?? 0) + 1),
    })
    pushChange({
      domain: "FAMILY",
      field: "relationshipProfile.familyObligations",
      label: "Increase family obligations",
      explanation: "This sounds like a real shift in obligation, not just emotional concern.",
      nextValue: clampSlider((profile.relationshipProfile?.familyObligations ?? 2) + 1),
    })
  }

  if (/(sleeping poorly|poor sleep|can.t sleep|insomnia|sleep has been bad)/i.test(text)) {
    pushChange({
      domain: "HEALTH",
      field: "healthRoutineProfile.sleepQuality",
      label: "Reduce sleep quality",
      explanation: "The update points to an active sleep problem that likely affects recovery.",
      nextValue: clampSlider((profile.healthRoutineProfile?.sleepQuality ?? 3) - 1),
    })
    pushChange({
      domain: "HEALTH",
      field: "healthRoutineProfile.routineStability",
      label: "Reduce routine stability",
      explanation: "Sleep disruption usually spills into routine consistency and daytime steadiness.",
      nextValue: clampSlider((profile.healthRoutineProfile?.routineStability ?? 3) - 1),
    })
  }

  if (/(considering moving|thinking about moving|might move|looking at apartments)/i.test(text)) {
    pushChange({
      domain: "HOUSING",
      field: "goalProfile.shortTermGoals",
      label: "Add a near-term move exploration goal",
      explanation: "This reads more like a pending decision than a completed life change, so it is safer to treat it as an active short-term consideration.",
      nextValue: [
        ...(profile.goalProfile?.shortTermGoals ?? []),
        "Evaluate a possible move without committing yet",
      ].slice(0, 3),
    })
    uncertainty.push("This update sounds like an open decision rather than a settled change. Review before saving.")
  }

  if (/(side hustle|freelance|extra client work|moonlighting)/i.test(text)) {
    pushChange({
      domain: "CAREER",
      field: "workProfile.incomeSources",
      label: "Increase income sources",
      explanation: "A side hustle usually means your work system now has more than one active stream.",
      nextValue: Math.min(6, (profile.workProfile?.incomeSources ?? 1) + 1),
    })
    pushChange({
      domain: "SIDE_PROJECT",
      field: "behavioralTendenciesProfile.overcommitment",
      label: "Revisit overcommitment tendency",
      explanation: "New parallel work is often valuable, but it also increases the chance of overscheduling.",
      nextValue: clampSlider((profile.behavioralTendenciesProfile?.overcommitment ?? 3) + 1),
    })
  }

  if (suggestions.length === 0) {
    pushChange({
      domain: "LIFESTYLE",
      field: "goalProfile.shortTermGoals",
      label: "Save as a general life update",
      explanation: "The parser could not confidently map this to one profile field, so it preserved it as a broader contextual note.",
      nextValue: [
        ...(profile.goalProfile?.shortTermGoals ?? []),
        "Review this update manually",
      ].slice(0, 3),
    })
    uncertainty.push("The parser is not confident about the exact structured change. You should review this closely.")
  }

  const parsed = parsedLifeUpdateSchema.parse({
    rawInput: text,
    parsedSummary: suggestions[0]?.explanation
      ? `Interpreted as ${suggestions[0].label.toLowerCase()} with ${suggestions.length - 1} additional change${suggestions.length === 1 ? "" : "s"}.`
      : "Interpreted as a general life-model update.",
    detectedDomains: Array.from(domains),
    suggestedChanges: suggestions,
    uncertainty,
  })

  return parsed
}
