import Link from "next/link"

import { signupAction } from "@/actions/auth"
import { AppHeader } from "@/components/app-header"
import { AuthForm } from "@/components/auth-form"
import { redirectIfAuthenticated } from "@/lib/server/auth"

export default async function SignupPage() {
  await redirectIfAuthenticated()
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)

  return (
    <div className="min-h-screen">
      <AppHeader currentPath="/signup" />
      <main className="mx-auto grid min-h-[calc(100svh-4.5rem)] w-full max-w-7xl items-start gap-10 px-4 py-10 md:px-8 md:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="order-2 space-y-5 lg:order-1">
          <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
            Create account
          </div>
          <h1 className="max-w-xl text-4xl italic leading-[1] tracking-tight text-foreground md:text-6xl">
            Start building the model your decisions actually need.
          </h1>
          <p className="max-w-lg text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
            Create a private workspace, capture the structure of your current life, and evaluate future moves against reality.
          </p>
          <Link href="/login" className="text-sm text-primary transition hover:text-primary/80">
            Already have an account? Log in.
          </Link>
        </div>
        <div className="order-1 lg:order-2">
          <AuthForm mode="signup" action={signupAction} googleEnabled={googleEnabled} />
        </div>
      </main>
    </div>
  )
}
