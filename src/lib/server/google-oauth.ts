import { createHash, randomBytes } from "node:crypto"

import { cookies } from "next/headers"

import { prisma } from "@/lib/server/prisma"

const GOOGLE_PROVIDER = "google"
const GOOGLE_STATE_COOKIE = "clearchoice_google_state"
const GOOGLE_VERIFIER_COOKIE = "clearchoice_google_verifier"
const OAUTH_COOKIE_DURATION_MS = 1000 * 60 * 10

type GoogleTokenResponse = {
  access_token: string
  expires_in: number
  id_token?: string
  scope: string
  token_type: "Bearer"
}

type GoogleUserProfile = {
  sub: string
  email: string
  email_verified: boolean
  name?: string
}

function toBase64Url(input: Buffer) {
  return input
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/g, "")
}

function getAppUrl(origin: string) {
  return (process.env.APP_URL || origin).replace(/\/$/, "")
}

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(Date.now() + OAUTH_COOKIE_DURATION_MS),
  }
}

export function isGoogleOAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
}

export function getGoogleOAuthCallbackUrl(origin: string) {
  return `${getAppUrl(origin)}/auth/google/callback`
}

export async function createGoogleAuthorizationUrl(origin: string) {
  if (!isGoogleOAuthConfigured()) {
    throw new Error("Google OAuth is not configured.")
  }

  const state = toBase64Url(randomBytes(24))
  const verifier = toBase64Url(randomBytes(32))
  const challenge = toBase64Url(createHash("sha256").update(verifier).digest())
  const cookieStore = await cookies()

  cookieStore.set(GOOGLE_STATE_COOKIE, state, getCookieOptions())
  cookieStore.set(GOOGLE_VERIFIER_COOKIE, verifier, getCookieOptions())

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: getGoogleOAuthCallbackUrl(origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  })

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

export async function readGoogleOAuthCookies() {
  const cookieStore = await cookies()
  return {
    state: cookieStore.get(GOOGLE_STATE_COOKIE)?.value,
    verifier: cookieStore.get(GOOGLE_VERIFIER_COOKIE)?.value,
  }
}

export async function clearGoogleOAuthCookies() {
  const cookieStore = await cookies()
  cookieStore.delete(GOOGLE_STATE_COOKIE)
  cookieStore.delete(GOOGLE_VERIFIER_COOKIE)
}

export async function exchangeGoogleCodeForProfile(
  code: string,
  verifier: string,
  origin: string,
) {
  if (!isGoogleOAuthConfigured()) {
    throw new Error("Google OAuth is not configured.")
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      code,
      code_verifier: verifier,
      grant_type: "authorization_code",
      redirect_uri: getGoogleOAuthCallbackUrl(origin),
    }),
    cache: "no-store",
  })

  if (!tokenResponse.ok) {
    throw new Error("Google token exchange failed.")
  }

  const tokens = (await tokenResponse.json()) as GoogleTokenResponse
  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: {
      Authorization: `Bearer ${tokens.access_token}`,
    },
    cache: "no-store",
  })

  if (!profileResponse.ok) {
    throw new Error("Google user profile request failed.")
  }

  const profile = (await profileResponse.json()) as GoogleUserProfile

  if (!profile.email || !profile.email_verified) {
    throw new Error("Google account email is not verified.")
  }

  return profile
}

export async function findOrCreateGoogleUser(profile: GoogleUserProfile) {
  if (!prisma) {
    throw new Error("DATABASE_URL is required before Google OAuth can be used.")
  }

  const existingOAuthAccount = await prisma.oAuthAccount.findUnique({
    where: {
      provider_providerAccountId: {
        provider: GOOGLE_PROVIDER,
        providerAccountId: profile.sub,
      },
    },
    include: {
      user: {
        include: {
          lifeProfile: {
            select: {
              onboardingCompletedAt: true,
            },
          },
        },
      },
    },
  })

  if (existingOAuthAccount) {
    return existingOAuthAccount.user
  }

  const normalizedEmail = profile.email.toLowerCase()
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      lifeProfile: {
        select: {
          onboardingCompletedAt: true,
        },
      },
    },
  })

  if (existingUser) {
    await prisma.oAuthAccount.create({
      data: {
        userId: existingUser.id,
        provider: GOOGLE_PROVIDER,
        providerAccountId: profile.sub,
        email: normalizedEmail,
      },
    })

    if (!existingUser.name && profile.name) {
      await prisma.user.update({
        where: { id: existingUser.id },
        data: { name: profile.name },
      })
      existingUser.name = profile.name
    }

    return existingUser
  }

  return prisma.user.create({
    data: {
      email: normalizedEmail,
      name: profile.name,
      oauthAccounts: {
        create: {
          provider: GOOGLE_PROVIDER,
          providerAccountId: profile.sub,
          email: normalizedEmail,
        },
      },
    },
    include: {
      lifeProfile: {
        select: {
          onboardingCompletedAt: true,
        },
      },
    },
  })
}
