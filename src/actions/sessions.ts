"use server"

import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import {
  clearSession,
  getSessionCookieName,
  revokeAllSessionsForUser,
  revokeOtherSessions,
  requireUser,
  sessionTokenHash,
} from "@/lib/server/auth"
import { serverLog } from "@/lib/server/log"

export async function revokeOtherSessionsAction() {
  const user = await requireUser()
  const cookieStore = await cookies()
  const token = cookieStore.get(getSessionCookieName())?.value

  if (!token) {
    redirect("/login")
  }

  await revokeOtherSessions(user.id, sessionTokenHash(token))
  serverLog("auth.revoke_other_sessions", { userId: user.id })
  revalidatePath("/settings")
}

export async function revokeAllSessionsAndSignOutAction() {
  const user = await requireUser()

  await revokeAllSessionsForUser(user.id)
  await clearSession()

  serverLog("auth.revoke_all_sessions", { userId: user.id })
  redirect("/login")
}
