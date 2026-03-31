import Link from "next/link"
import {
  ArrowRightIcon,
  Layers3Icon,
  RefreshCcwDotIcon,
  ShieldCheckIcon,
  SplitSquareVerticalIcon,
} from "lucide-react"

import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getCurrentUser } from "@/lib/server/auth"

export default async function HomePage() {
  const user = await getCurrentUser()

  return (
    <div className="min-h-screen">
      <AppHeader currentPath="/" authenticated={Boolean(user)} userName={user?.name} />

      <main>
        <section className="hero-glow border-b ambient-line">
          <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] w-full max-w-7xl items-center gap-10 px-4 py-16 md:px-8 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="space-y-7 fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border ambient-line bg-card/70 px-4 py-2 text-xs tracking-[0.22em] uppercase text-muted-foreground">
                Personal risk evaluator
              </div>
              <div className="space-y-5">
                <h1 className="max-w-4xl text-balance text-4xl italic leading-[0.98] tracking-tight text-foreground sm:text-5xl md:text-7xl lg:text-8xl">
                  Model your life. Evaluate decisions in context.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-muted-foreground md:text-xl md:leading-8">
                  A private decision layer for work, money, relationships, health, and goals.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={user ? "/dashboard" : "/signup"}>
                  <Button size="lg" className="rounded-full px-6">
                    {user ? "Open workspace" : "Get started"}
                    <ArrowRightIcon />
                  </Button>
                </Link>
                {!user ? (
                  <Link href="/login">
                    <Button variant="outline" size="lg" className="rounded-full px-6">
                      Log in
                    </Button>
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="fade-up">
              <div className="glass-panel surface-shadow rounded-[1.5rem] border ambient-line p-4 sm:p-5 md:rounded-[2rem] md:p-8">
                <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
                  <div className="rounded-[1.25rem] bg-card/80 p-4 md:rounded-[1.5rem] md:p-5">
                    <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                      Life stability
                    </div>
                    <div className="mt-3 font-heading text-4xl italic text-foreground md:text-5xl">72</div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">Stable, but not loose.</p>
                  </div>
                  <div className="rounded-[1.25rem] bg-card/80 p-4 md:rounded-[1.5rem] md:p-5">
                    <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                      Adaptive capacity
                    </div>
                    <div className="mt-3 font-heading text-4xl italic text-foreground md:text-5xl">64</div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">Change is possible, but capacity is mixed.</p>
                  </div>
                  <div className="rounded-[1.25rem] bg-card/80 p-4 md:col-span-2 md:rounded-[1.5rem] md:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                          Decision preview
                        </div>
                        <div className="mt-2 text-2xl italic text-foreground md:text-3xl">
                          Good long-term move, poor timing
                        </div>
                      </div>
                      <div className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-100">
                        Fragility 67
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-muted-foreground">Right direction. Weak timing.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-20">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Layers3Icon,
                title: "Model the system",
                copy: "Capture the current state of your life as one model.",
              },
              {
                icon: RefreshCcwDotIcon,
                title: "Keep it current",
                copy: "Add updates in plain language. Confirm before anything changes.",
              },
              {
                icon: SplitSquareVerticalIcon,
                title: "Evaluate choices in context",
                copy: "See tradeoffs, buffers, and fragility before you act.",
              },
            ].map((item) => (
              <div key={item.title} className="space-y-4 border-t ambient-line pt-5">
                <item.icon className="size-5 text-primary" />
                <h2 className="text-xl italic text-foreground md:text-2xl">{item.title}</h2>
                <p className="text-sm leading-7 text-muted-foreground">{item.copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y ambient-line bg-card/40">
          <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-16 md:px-8 md:py-20 lg:grid-cols-3 lg:gap-6">
            <Card className="border-none bg-card/75">
              <CardHeader>
                <CardTitle className="text-xl italic md:text-2xl">What improves</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-7 text-muted-foreground">
                Surfaces real upside.
              </CardContent>
            </Card>
            <Card className="border-none bg-card/75">
              <CardHeader>
                <CardTitle className="text-xl italic md:text-2xl">What becomes fragile</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-7 text-muted-foreground">
                Flags what the decision would strain.
              </CardContent>
            </Card>
            <Card className="border-none bg-card/75">
              <CardHeader>
                <CardTitle className="text-xl italic md:text-2xl">Why it says that</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-7 text-muted-foreground">
                Keeps the reasoning visible.
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.95fr]">
            <div className="space-y-5">
              <div className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
                Privacy posture
              </div>
              <h2 className="max-w-2xl text-3xl italic leading-tight text-foreground md:text-5xl">
                Built for sensitive context.
              </h2>
              <p className="max-w-2xl text-base leading-8 text-muted-foreground">
                Private, analytical, and user-controlled.
              </p>
            </div>
            <div className="rounded-[2rem] border ambient-line bg-card/70 p-8 surface-shadow">
              <div className="flex items-center gap-3 text-primary">
                <ShieldCheckIcon className="size-5" />
                <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                  Private workspace
                </div>
              </div>
              <ul className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground">
                <li>Secure sessions.</li>
                <li>User-confirmed updates.</li>
                <li>Delete updates, decisions, or the full model.</li>
                <li>No fake certainty.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
