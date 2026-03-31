import { NextResponse } from "next/server"

import { createGoogleAuthorizationUrl, isGoogleOAuthConfigured } from "@/lib/server/google-oauth"

function redirectWithError(origin: string, message: string) {
  const url = new URL("/login", origin)
  url.searchParams.set("error", message)
  return NextResponse.redirect(url)
}

export async function GET(request: Request) {
  const origin = new URL(request.url).origin

  if (!isGoogleOAuthConfigured()) {
    return redirectWithError(origin, "Google sign-in is not configured yet.")
  }

  try {
    const authorizationUrl = await createGoogleAuthorizationUrl(origin)
    return NextResponse.redirect(authorizationUrl)
  } catch {
    return redirectWithError(origin, "Google sign-in could not be started.")
  }
}
