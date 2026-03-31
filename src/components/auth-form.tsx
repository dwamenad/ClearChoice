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
}

const emptyState: AuthActionState = {}

export function AuthForm({ mode, action }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, emptyState)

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

          {state.error ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {state.error}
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
