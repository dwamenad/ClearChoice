"use client"

import { useActionState } from "react"
import Link from "next/link"

import type { AuthActionState } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type AuthFormProps = {
  mode: "login" | "signup"
  action: (
    previousState: AuthActionState,
    formData: FormData,
  ) => Promise<AuthActionState>
  googleEnabled?: boolean
  oauthError?: string
}

const emptyState: AuthActionState = {}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        d="M21.8 12.23c0-.76-.07-1.49-.19-2.18H12v4.13h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.59Z"
        fill="currentColor"
      />
      <path
        d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.07.97-3.45.97-2.65 0-4.9-1.79-5.7-4.2H2.9v2.64A10 10 0 0 0 12 22Z"
        fill="currentColor"
        opacity="0.82"
      />
      <path
        d="M6.3 13.74A5.98 5.98 0 0 1 6 12c0-.6.1-1.19.3-1.74V7.62H2.9A10 10 0 0 0 2 12c0 1.61.39 3.14 1.08 4.38l3.22-2.64Z"
        fill="currentColor"
        opacity="0.64"
      />
      <path
        d="M12 6.06c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 2.93 14.74 2 12 2A10 10 0 0 0 2.9 7.62l3.4 2.64c.8-2.41 3.05-4.2 5.7-4.2Z"
        fill="currentColor"
        opacity="0.48"
      />
    </svg>
  )
}

export function AuthForm({ mode, action, googleEnabled = false, oauthError }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, emptyState)
  const errorMessage = state.error ?? oauthError

  return (
    <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
      <CardHeader className="pb-2">
        <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
          {mode === "login" ? "Return to your model" : "Create a secure workspace"}
        </div>
        <CardTitle className="pt-1 text-4xl italic text-foreground">
          {mode === "login" ? "Log in" : "Create account"}
        </CardTitle>
        <CardDescription className="max-w-sm text-sm leading-6">
          {mode === "login"
            ? "Access your current life model, recent updates, and decision history."
            : "Set up a private account to start modeling your current life and evaluate future decisions with context."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {googleEnabled ? (
          <>
            <Link href="/auth/google">
              <Button variant="outline" size="lg" className="w-full rounded-full">
                <GoogleIcon />
                Continue with Google
              </Button>
            </Link>
            <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-muted-foreground">
              <div className="h-px flex-1 bg-border" />
              <span>or</span>
              <div className="h-px flex-1 bg-border" />
            </div>
          </>
        ) : null}

        <form action={formAction} className="space-y-5">
          <FieldGroup className="space-y-5">
            {mode === "signup" ? (
              <Field>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input id="name" name="name" autoComplete="name" required />
              </Field>
            ) : null}
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
              />
            </Field>
          </FieldGroup>

          {errorMessage ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {errorMessage}
            </div>
          ) : null}

          <Button type="submit" size="lg" className="w-full rounded-full" disabled={pending}>
            {pending
              ? mode === "login"
                ? "Logging in..."
                : "Creating account..."
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </Button>
        </form>

        <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
          <div>
            {mode === "login" ? "Need an account?" : "Already have an account?"}
          </div>
          <Link
            href={mode === "login" ? "/signup" : "/login"}
            className="text-primary transition hover:text-primary/80"
          >
            {mode === "login" ? "Create one" : "Log in"}
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
