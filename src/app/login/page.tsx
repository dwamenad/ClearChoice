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
      <main className="mx-auto grid min-h-[calc(100svh-4.5rem)] w-full max-w-7xl items-start gap-10 px-4 py-10 md:px-8 md:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="order-2 space-y-5 lg:order-1">
          <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
            Secure access
          </div>
          <h1 className="max-w-xl text-4xl italic leading-[1] tracking-tight text-foreground md:text-6xl">
            Return to your decision workspace.
          </h1>
          <p className="max-w-lg text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
            Continue from the latest model, review past analyses, or update what changed.
          </p>
          <Link href="/signup" className="text-sm text-primary transition hover:text-primary/80">
            Need an account? Create one here.
          </Link>
        </div>
        <div className="order-1 lg:order-2">
          <AuthForm
          mode="login"
          action={loginAction}
          googleEnabled={googleEnabled}
          oauthError={oauthError}
          />
        </div>
      </main>
    </div>
  )
}
