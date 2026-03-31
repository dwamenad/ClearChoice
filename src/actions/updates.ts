"use server"

import { revalidatePath } from "next/cache"

import { parseLifeUpdate } from "@/lib/clearchoice/update-parser"
import {
  lifeUpdateDraftSchema,
  parsedLifeUpdateSchema,
  type ParsedLifeUpdate,
} from "@/lib/clearchoice/schemas"
import { requireUser } from "@/lib/server/auth"
import { getLifeProfileForUser, saveConfirmedLifeUpdate } from "@/lib/server/clearchoice-data"

export async function parseLifeUpdateAction(rawInput: string): Promise<ParsedLifeUpdate> {
  const user = await requireUser()
  const { rawInput: cleanInput } = lifeUpdateDraftSchema.parse({ rawInput })
  const profile = await getLifeProfileForUser(user.id)

  if (!profile) {
    throw new Error("Complete onboarding before adding life updates.")
  }

  return parseLifeUpdate(cleanInput, profile)
}

export async function confirmLifeUpdateAction(parsedPayload: ParsedLifeUpdate) {
  const user = await requireUser()
  const parsed = parsedLifeUpdateSchema.parse(parsedPayload)

  await saveConfirmedLifeUpdate(user.id, parsed)

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
  return { ok: true }
}
