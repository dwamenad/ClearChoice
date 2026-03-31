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
          <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] w-full max-w-7xl items-center gap-14 px-5 py-20 md:px-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-8 fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border ambient-line bg-card/70 px-4 py-2 text-xs tracking-[0.22em] uppercase text-muted-foreground">
                Personal risk evaluator
              </div>
              <div className="space-y-6">
                <h1 className="max-w-4xl text-balance text-6xl italic leading-[0.94] tracking-tight text-foreground md:text-8xl">
                  Build a living model of your life, then evaluate decisions with full context.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-muted-foreground md:text-xl">
                  ClearChoice is a private decision-support layer. It tracks the state of your work, money, relationships, health, goals, and behavioral tendencies so future choices can be judged against the system they will actually hit.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={user ? "/dashboard" : "/signup"}>
                  <Button size="lg" className="rounded-full px-6">
                    {user ? "Enter workspace" : "Start building your model"}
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
              <div className="glass-panel surface-shadow rounded-[2rem] border ambient-line p-6 md:p-8">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-[1.5rem] bg-card/80 p-5">
                    <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                      Life stability
                    </div>
                    <div className="mt-3 font-heading text-5xl italic text-foreground">72</div>
                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                      Stable enough to absorb thoughtful change, but not with unlimited slack.
                    </p>
                  </div>
                  <div className="rounded-[1.5rem] bg-card/80 p-5">
                    <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                      Adaptive capacity
                    </div>
                    <div className="mt-3 font-heading text-5xl italic text-foreground">64</div>
                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                      Moderate room for change, but stress and routine drag reduce resilience.
                    </p>
                  </div>
                  <div className="rounded-[1.5rem] bg-card/80 p-5 md:col-span-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                          Decision preview
                        </div>
                        <div className="mt-2 text-3xl italic text-foreground">
                          Good long-term move, poor timing
                        </div>
                      </div>
                      <div className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-100">
                        Fragility 67
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-muted-foreground">
                      The direction may be right, but current financial slack and elevated stress mean the system would absorb the transition poorly right now.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Layers3Icon,
                title: "Model the system",
                copy: "Capture work, money, obligations, stress, goals, and behavioral tendencies as one structured life model.",
              },
              {
                icon: RefreshCcwDotIcon,
                title: "Keep it current",
                copy: "Add natural-language updates when life changes. ClearChoice proposes structured edits, and you confirm them before they stick.",
              },
              {
                icon: SplitSquareVerticalIcon,
                title: "Evaluate choices in context",
                copy: "Every decision is judged against buffers, current strain, goal fit, and second-order fragility rather than isolated upside.",
              },
            ].map((item) => (
              <div key={item.title} className="space-y-4 border-t ambient-line pt-5">
                <item.icon className="size-5 text-primary" />
                <h2 className="text-2xl italic text-foreground">{item.title}</h2>
                <p className="text-sm leading-7 text-muted-foreground">{item.copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y ambient-line bg-card/40">
          <div className="mx-auto grid w-full max-w-7xl gap-6 px-5 py-20 md:px-8 lg:grid-cols-3">
            <Card className="border-none bg-card/75">
              <CardHeader>
                <CardTitle className="text-2xl italic">What improves</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-7 text-muted-foreground">
                ClearChoice surfaces the upside a decision genuinely offers instead of flattening everything into risk avoidance.
              </CardContent>
            </Card>
            <Card className="border-none bg-card/75">
              <CardHeader>
                <CardTitle className="text-2xl italic">What becomes fragile</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-7 text-muted-foreground">
                It flags the buffers a decision would consume, the routines it would destabilize, and the obligations it would magnify.
              </CardContent>
            </Card>
            <Card className="border-none bg-card/75">
              <CardHeader>
                <CardTitle className="text-2xl italic">Why it says that</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-7 text-muted-foreground">
                Every assessment is factor-based. Facts, inferences, and uncertainty are presented separately so the reasoning stays auditable.
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-5 py-20 md:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.95fr]">
            <div className="space-y-5">
              <div className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
                Privacy posture
              </div>
              <h2 className="max-w-2xl text-5xl italic leading-tight text-foreground">
                Serious enough for intimate information.
              </h2>
              <p className="max-w-2xl text-base leading-8 text-muted-foreground">
                This product is designed to feel private, analytical, and respectful. You control updates, deletion, and the shape of the model itself. The system is here to make tradeoffs legible, not to pretend it knows more than it does.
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
                <li>Clear account creation and secure sessions.</li>
                <li>User-confirmed updates before the model changes.</li>
                <li>Delete updates, delete decisions, or reset the entire life model.</li>
                <li>No anthropomorphic assistant. No mystical language. No fake certainty.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
