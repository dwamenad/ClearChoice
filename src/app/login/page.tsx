import Link from "next/link"

import { loginAction } from "@/actions/auth"
import { AppHeader } from "@/components/app-header"
import { AuthForm } from "@/components/auth-form"
import { redirectIfAuthenticated } from "@/lib/server/auth"

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[] }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  await redirectIfAuthenticated()
  const params = await searchParams
  const oauthError = Array.isArray(params.error) ? params.error[0] : params.error
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)

  return (
    <div className="min-h-screen">
      <AppHeader currentPath="/login" />
      <main className="mx-auto grid min-h-[calc(100svh-4.5rem)] w-full max-w-7xl items-center gap-12 px-5 py-16 md:px-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
            Secure access
          </div>
          <h1 className="max-w-xl text-6xl italic leading-[0.95] tracking-tight text-foreground">
            Return to your decision workspace.
          </h1>
          <p className="max-w-lg text-base leading-8 text-muted-foreground">
            Continue from the latest life model, review past analyses, or update what has changed before your next decision.
          </p>
          <Link href="/signup" className="text-sm text-primary transition hover:text-primary/80">
            Need an account? Create one here.
          </Link>
        </div>
        <AuthForm
          mode="login"
          action={loginAction}
          googleEnabled={googleEnabled}
          oauthError={oauthError}
        />
      </main>
    </div>
  )
}
