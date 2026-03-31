import { NextResponse } from "next/server"

import {
  createSessionRecord,
  getPostAuthRedirectPath,
  getSessionCookieName,
  getSessionCookieOptions,
} from "@/lib/server/auth"
import {
  clearGoogleOAuthCookies,
  exchangeGoogleCodeForProfile,
  findOrCreateGoogleUser,
  readGoogleOAuthCookies,
} from "@/lib/server/google-oauth"

function redirectWithError(origin: string, message: string) {
  const url = new URL("/login", origin)
  url.searchParams.set("error", message)
  return NextResponse.redirect(url)
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")
  const origin = url.origin

  if (!code || !state) {
    return redirectWithError(origin, "Google sign-in was incomplete.")
  }

  const cookieState = await readGoogleOAuthCookies()

  try {
    if (!cookieState.state || !cookieState.verifier || cookieState.state !== state) {
      return redirectWithError(origin, "Google sign-in could not be verified.")
    }

    const profile = await exchangeGoogleCodeForProfile(code, cookieState.verifier, origin)
    const user = await findOrCreateGoogleUser(profile)
    const nextPath = await getPostAuthRedirectPath(user.id)
    const session = await createSessionRecord(user.id)
    const response = NextResponse.redirect(new URL(nextPath, origin))
    response.cookies.set(
      getSessionCookieName(),
      session.token,
      getSessionCookieOptions(session.expiresAt),
    )
    return response
  } catch {
    return redirectWithError(origin, "Google sign-in failed.")
  } finally {
    await clearGoogleOAuthCookies()
  }
}
