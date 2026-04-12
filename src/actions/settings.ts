"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { riskProfileSchema, type RiskProfileInput } from "@/lib/clearchoice/schemas"
import { requireUser } from "@/lib/server/auth"
import {
  deleteDecision,
  deleteLifeUpdate,
  resetLifeModel,
  updateRiskProfile,
} from "@/lib/server/clearchoice-data"
import { serverLog } from "@/lib/server/log"

export async function deleteDecisionAction(decisionId: string) {
  const user = await requireUser()
  await deleteDecision(user.id, decisionId)
  serverLog("settings.delete_decision", { userId: user.id, decisionId })

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
}

export async function deleteLifeUpdateAction(updateId: string) {
  const user = await requireUser()
  await deleteLifeUpdate(user.id, updateId)
  serverLog("settings.delete_update", { userId: user.id, updateId })

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
}

export async function resetLifeModelAction() {
  const user = await requireUser()
  await resetLifeModel(user.id)
  serverLog("settings.reset_life_model", { userId: user.id })

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
  redirect("/onboarding")
}

export async function updateRiskProfileAction(input: RiskProfileInput) {
  const user = await requireUser()
  const parsed = riskProfileSchema.parse(input)

  await updateRiskProfile(user.id, parsed)

  revalidatePath("/dashboard")
  revalidatePath("/settings")
  revalidatePath("/history")
  revalidatePath("/decisions/new")

  return { ok: true }
}
