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
      <main className="mx-auto grid min-h-[calc(100svh-4.5rem)] w-full max-w-7xl items-center gap-12 px-5 py-16 md:px-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-6">
          <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
            Create account
          </div>
          <h1 className="max-w-xl text-6xl italic leading-[0.95] tracking-tight text-foreground">
            Start building the model your decisions actually need.
          </h1>
          <p className="max-w-lg text-base leading-8 text-muted-foreground">
            Create a private workspace, capture the structure of your current life, and start evaluating future moves against reality instead of isolated pros and cons.
          </p>
          <Link href="/login" className="text-sm text-primary transition hover:text-primary/80">
            Already have an account? Log in.
          </Link>
        </div>
        <AuthForm mode="signup" action={signupAction} googleEnabled={googleEnabled} />
      </main>
    </div>
  )
}
