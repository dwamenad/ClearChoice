"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { requireUser } from "@/lib/server/auth"
import { deleteDecision, deleteLifeUpdate, resetLifeModel } from "@/lib/server/clearchoice-data"

export async function deleteDecisionAction(decisionId: string) {
  const user = await requireUser()
  await deleteDecision(user.id, decisionId)

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
}

export async function deleteLifeUpdateAction(updateId: string) {
  const user = await requireUser()
  await deleteLifeUpdate(user.id, updateId)

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
}

export async function resetLifeModelAction() {
  const user = await requireUser()
  await resetLifeModel(user.id)

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
  redirect("/onboarding")
}
