"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { buildBasesHref, normalizeBasesState } from "@/lib/clearchoice/bases"
import { savedBaseViewSchema } from "@/lib/clearchoice/schemas"
import { requireUser } from "@/lib/server/auth"
import { deleteSavedBaseView, saveSavedBaseView } from "@/lib/server/clearchoice-data"

function resolveReturnTo(formData: FormData, fallback: string) {
  const returnTo = formData.get("returnTo")
  return typeof returnTo === "string" && returnTo.startsWith("/bases") ? returnTo : fallback
}

export async function saveBaseViewAction(formData: FormData) {
  const user = await requireUser()
  const normalized = normalizeBasesState({
    view: typeof formData.get("view") === "string" ? (formData.get("view") as string) : null,
    filter: typeof formData.get("filter") === "string" ? (formData.get("filter") as string) : null,
    domain: typeof formData.get("domain") === "string" ? (formData.get("domain") as string) : null,
  })

  const parsed = savedBaseViewSchema.parse({
    name: typeof formData.get("name") === "string" ? formData.get("name") : "",
    view: normalized.view,
    filter: normalized.filter,
    domain: normalized.domain,
  })

  await saveSavedBaseView(user.id, parsed)

  revalidatePath("/bases")
  revalidatePath("/dashboard")

  redirect(resolveReturnTo(formData, buildBasesHref(normalized)))
}

export async function deleteSavedBaseViewAction(formData: FormData) {
  const user = await requireUser()
  const savedViewId = formData.get("savedViewId")

  if (typeof savedViewId === "string" && savedViewId.length > 0) {
    await deleteSavedBaseView(user.id, savedViewId)
  }

  revalidatePath("/bases")
  revalidatePath("/dashboard")

  redirect(resolveReturnTo(formData, "/bases"))
}
