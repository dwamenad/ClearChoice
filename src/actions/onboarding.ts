"use server"

import { revalidatePath } from "next/cache"

import { onboardingSchema, type OnboardingInput } from "@/lib/clearchoice/schemas"
import { requireUser } from "@/lib/server/auth"
import { saveOnboarding } from "@/lib/server/clearchoice-data"

export async function saveOnboardingAction(input: OnboardingInput) {
  const user = await requireUser()
  const parsed = onboardingSchema.parse(input)

  await saveOnboarding(user.id, parsed)

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
  revalidatePath("/onboarding")
  revalidatePath("/profile/edit")
  return { ok: true }
}
