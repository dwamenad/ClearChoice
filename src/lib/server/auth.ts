import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import type { Session, User } from "@/generated/prisma/client"
import { prisma } from "@/lib/server/prisma"

const scrypt = promisify(scryptCallback)

const SESSION_COOKIE = "clearchoice_session"
/** Shorter-lived sessions reduce exposure if a device is lost; users can extend via “stay signed in” later. */
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 14

export type SessionContext = {
  session: Pick<Session, "id" | "expiresAt" | "createdAt" | "lastSeenAt">
  user: User
}

function ensureDatabase() {
  if (!prisma) {
    throw new Error("DATABASE_URL is required for auth and persistence features.")
  }

  return prisma
}

export function sessionTokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export async function getPostAuthRedirectPath(userId: string) {
  const db = ensureDatabase()
  const profile = await db.lifeProfile.findUnique({
    where: { userId },
    select: { onboardingCompletedAt: true },
  })

  return profile?.onboardingCompletedAt ? "/dashboard" : "/onboarding"
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex")
  const key = (await scrypt(password, salt, 64)) as Buffer
  return `${salt}:${key.toString("hex")}`
}

export async function verifyPassword(password: string, storedHash: string) {
  const [salt, derivedKey] = storedHash.split(":")
  if (!salt || !derivedKey) {
    return false
  }

  const key = (await scrypt(password, salt, 64)) as Buffer
  return timingSafeEqual(Buffer.from(derivedKey, "hex"), key)
}

export function getSessionCookieName() {
  return SESSION_COOKIE
}

export function getSessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  }
}

export async function createSessionRecord(userId: string) {
  const db = ensureDatabase()
  const token = randomBytes(32).toString("hex")
  const tokenHash = sessionTokenHash(token)
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)

  await db.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  })

  return { token, expiresAt }
}

export async function createSession(userId: string) {
  const { token, expiresAt } = await createSessionRecord(userId)
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, getSessionCookieOptions(expiresAt))
}

export async function clearSession() {
  const db = ensureDatabase()
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value

  if (token) {
    await db.session.deleteMany({
      where: {
        tokenHash: sessionTokenHash(token),
      },
    })
  }

  cookieStore.delete(SESSION_COOKIE)
}

export async function getSessionContext(): Promise<SessionContext | null> {
  if (!prisma) {
    return null
  }

  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value

  if (!token) {
    return null
  }

  const tokenHash = sessionTokenHash(token)
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  })

  if (!session || session.expiresAt < new Date()) {
    cookieStore.delete(SESSION_COOKIE)
    if (session) {
      await prisma.session.delete({ where: { id: session.id } })
    }
    return null
  }

  await prisma.session.update({
    where: { id: session.id },
    data: { lastSeenAt: new Date() },
  })

  const { user, ...sessionRow } = session

  return {
    session: {
      id: sessionRow.id,
      expiresAt: sessionRow.expiresAt,
      createdAt: sessionRow.createdAt,
      lastSeenAt: new Date(),
    },
    user,
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const ctx = await getSessionContext()
  return ctx?.user ?? null
}

export async function listSessionsForUser(userId: string) {
  const db = ensureDatabase()
  return db.session.findMany({
    where: { userId, expiresAt: { gt: new Date() } },
    orderBy: { lastSeenAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      lastSeenAt: true,
      expiresAt: true,
    },
  })
}

export async function revokeOtherSessions(userId: string, currentTokenHash: string) {
  const db = ensureDatabase()
  await db.session.deleteMany({
    where: {
      userId,
      NOT: { tokenHash: currentTokenHash },
    },
  })
}

export async function revokeAllSessionsForUser(userId: string) {
  const db = ensureDatabase()
  await db.session.deleteMany({ where: { userId } })
}

export async function requireUser() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return user
}

export async function redirectIfAuthenticated() {
  const user = await getCurrentUser()

  if (user) {
    redirect("/dashboard")
  }
}
