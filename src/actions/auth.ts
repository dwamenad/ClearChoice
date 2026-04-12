"use server"

import { z } from "zod"
import { redirect } from "next/navigation"

import {
  clearSession,
  createSession,
  getPostAuthRedirectPath,
  hashPassword,
  verifyPassword,
} from "@/lib/server/auth"
import { serverLog } from "@/lib/server/log"
import { prisma } from "@/lib/server/prisma"

export type AuthActionState = {
  error?: string
}

const authSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters."),
})

const signupSchema = authSchema.extend({
  name: z.string().trim().min(2, "Name is required.").max(60),
})

export async function signupAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!prisma) {
    return { error: "DATABASE_URL is required before accounts can be created." }
  }

  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    serverLog("auth.signup_validation_failed", {})
    return { error: parsed.error.issues[0]?.message ?? "Invalid sign up form." }
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  })

  if (existingUser) {
    serverLog("auth.signup_duplicate_email", {})
    return { error: "An account with that email already exists." }
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
    },
  })

  await createSession(user.id)
  redirect(await getPostAuthRedirectPath(user.id))
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!prisma) {
    return { error: "DATABASE_URL is required before accounts can be used." }
  }

  const parsed = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    serverLog("auth.login_validation_failed", {})
    return { error: parsed.error.issues[0]?.message ?? "Invalid login form." }
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  })

  if (!user) {
    serverLog("auth.login_failed", { reason: "no_user" })
    return { error: "No account found for that email." }
  }

  if (!user.passwordHash) {
    serverLog("auth.login_failed", { reason: "oauth_only" })
    return { error: "This account uses Google sign-in. Continue with Google instead." }
  }

  const isValid = await verifyPassword(parsed.data.password, user.passwordHash)
  if (!isValid) {
    serverLog("auth.login_failed", { reason: "bad_password" })
    return { error: "Incorrect password." }
  }

  await createSession(user.id)
  redirect(await getPostAuthRedirectPath(user.id))
}

export async function logoutAction() {
  await clearSession()
  serverLog("auth.logout", {})
  redirect("/login")
}
