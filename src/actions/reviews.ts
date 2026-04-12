"use server"

import { revalidatePath } from "next/cache"

import { weeklyReviewSchema, type WeeklyReviewInput } from "@/lib/clearchoice/schemas"
import { requireUser } from "@/lib/server/auth"
import { saveWeeklyReview } from "@/lib/server/clearchoice-data"

export async function saveWeeklyReviewAction(input: WeeklyReviewInput) {
  const user = await requireUser()
  const parsed = weeklyReviewSchema.parse(input)

  await saveWeeklyReview(user.id, parsed)

  revalidatePath("/dashboard")
  revalidatePath("/history")
  revalidatePath("/settings")
  revalidatePath("/reviews/weekly")

  return { ok: true }
}
