import type { DecisionInput } from "@/lib/clearchoice/schemas"

export type DecisionTemplateId =
  | "job"
  | "housing"
  | "money"
  | "relationship"
  | "health"
  | "side_project"

export const DECISION_TEMPLATE_IDS: DecisionTemplateId[] = [
  "job",
  "housing",
  "money",
  "relationship",
  "health",
  "side_project",
]

export function isDecisionTemplateId(value: string | null): value is DecisionTemplateId {
  return value !== null && DECISION_TEMPLATE_IDS.includes(value as DecisionTemplateId)
}

/** Valid `DecisionInput` starters — merge over defaults before the user edits. */
export const decisionQuickTemplates: Record<
  DecisionTemplateId,
  { label: string; hint: string; input: DecisionInput }
> = {
  job: {
    label: "Job / role",
    hint: "Career move, offer, or quit",
    input: {
      title: "Job or role decision",
      description:
        "I am weighing a job or role change. I want to see how timing, workload, income stability, and stress interact with my current life model before I commit.",
      pros: ["Better trajectory or pay", "More interesting work", "Leave a draining situation"],
      cons: ["Transition risk", "Possible income uncertainty", "Short-term overload"],
      timeframe: "NEXT_3_MONTHS",
      urgency: "MEDIUM",
      domainTags: ["CAREER"],
      userNotes: null,
    },
  },
  housing: {
    label: "Housing / move",
    hint: "Rent, buy, relocate",
    input: {
      title: "Housing or move decision",
      description:
        "I am considering moving, renewing a lease, or changing my housing costs. I want clarity on financial slack, routine disruption, and family impact.",
      pros: ["Better fit or commute", "Lower stress environment", "Long-term financial upside"],
      cons: ["Upfront costs", "Moving stress", "Lock-in or market risk"],
      timeframe: "NEXT_12_MONTHS",
      urgency: "MEDIUM",
      domainTags: ["HOUSING", "MONEY"],
      userNotes: null,
    },
  },
  money: {
    label: "Money / debt",
    hint: "Major expense, debt, savings",
    input: {
      title: "Financial decision",
      description:
        "I am deciding on a meaningful money move—debt, savings, a large purchase, or a change in cash flow. I want to see fragility if buffers are thin.",
      pros: ["Reduce interest or stress", "Build security", "Unlock a needed purchase"],
      cons: ["Shrinks cash buffer", "Less optionality", "Harder to absorb shocks"],
      timeframe: "NEXT_3_MONTHS",
      urgency: "MEDIUM",
      domainTags: ["MONEY"],
      userNotes: null,
    },
  },
  relationship: {
    label: "Relationship / family",
    hint: "Partner, family obligation",
    input: {
      title: "Relationship or family decision",
      description:
        "I am navigating a relationship or family decision that could change support, time, or emotional load. I want to see downstream effects on stability and capacity.",
      pros: ["More alignment or honesty", "Clearer boundaries", "Better long-term fit"],
      cons: ["Emotional cost", "Time and logistics", "Uncertainty for others involved"],
      timeframe: "NEXT_12_MONTHS",
      urgency: "LOW",
      domainTags: ["RELATIONSHIP", "FAMILY"],
      userNotes: null,
    },
  },
  health: {
    label: "Health / capacity",
    hint: "Burnout, treatment, pace",
    input: {
      title: "Health or capacity decision",
      description:
        "I am deciding something that affects sleep, stress, energy, or medical care. I want timing risk if my routine is already stretched.",
      pros: ["Protect long-term health", "Sustainable pace", "Address a problem early"],
      cons: ["Short-term disruption", "Cost or time", "Uncertainty during recovery"],
      timeframe: "NEXT_3_MONTHS",
      urgency: "MEDIUM",
      domainTags: ["HEALTH"],
      userNotes: null,
    },
  },
  side_project: {
    label: "Side project / study",
    hint: "Extra commitment, course",
    input: {
      title: "Side project or study decision",
      description:
        "I am considering adding a side project, course, or business on top of existing work. I want to see time burden and fragility if my margins are tight.",
      pros: ["Skill or income growth", "Creative outlet", "Future optionality"],
      cons: ["Time debt", "Burnout risk", "Less recovery space"],
      timeframe: "NEXT_12_MONTHS",
      urgency: "LOW",
      domainTags: ["SIDE_PROJECT", "CAREER"],
      userNotes: null,
    },
  },
}

export type UpdateTemplateId = "rent" | "income" | "relationship" | "health" | "job" | "care"

export const UPDATE_TEMPLATE_IDS: UpdateTemplateId[] = [
  "rent",
  "income",
  "relationship",
  "health",
  "job",
  "care",
]

export function isUpdateTemplateId(value: string | null): value is UpdateTemplateId {
  return value !== null && UPDATE_TEMPLATE_IDS.includes(value as UpdateTemplateId)
}

export const updateQuickTemplates: Record<
  UpdateTemplateId,
  { label: string; text: string }
> = {
  rent: {
    label: "Rent / housing cost",
    text: "My rent or housing payment changed. Here is what moved: ",
  },
  income: {
    label: "Income change",
    text: "My income changed (raise, cut, or job shift). Details: ",
  },
  relationship: {
    label: "Relationship shift",
    text: "Something meaningful shifted in my relationship or family obligations. What happened: ",
  },
  health: {
    label: "Health / stress",
    text: "My health, sleep, or stress level changed in a way that matters for my routine. Context: ",
  },
  job: {
    label: "Work situation",
    text: "My work situation changed—hours, role, stability, or team. Summary: ",
  },
  care: {
    label: "Caregiving",
    text: "My caregiving or family support responsibilities changed. Details: ",
  },
}
