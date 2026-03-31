"use server"

import { revalidatePath } from "next/cache"

import {
  decisionInputSchema,
  outcomeReflectionSchema,
  type DecisionInput,
  type OutcomeReflectionInput,
} from "@/lib/clearchoice/schemas"
import { requireUser } from "@/lib/server/auth"
import { saveDecisionEvaluation, saveDecisionOutcome } from "@/lib/server/clearchoice-data"

export async function evaluateDecisionAction(input: DecisionInput) {
  const user = await requireUser()
  const parsed = decisionInputSchema.parse(input)
  const decisionId = await saveDecisionEvaluation(user.id, parsed)

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath(`/decisions/${decisionId}`)
  return { decisionId }
}

export async function saveOutcomeReflectionAction(
  decisionId: string,
  input: OutcomeReflectionInput,
) {
  const user = await requireUser()
  const parsed = outcomeReflectionSchema.parse(input)

  await saveDecisionOutcome(user.id, decisionId, parsed)

  revalidatePath(`/decisions/${decisionId}`)
  revalidatePath("/history")
  return { ok: true }
}
