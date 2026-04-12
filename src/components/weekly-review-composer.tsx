"use client"

import Link from "next/link"
import { startTransition, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRightIcon, CalendarCheck2Icon, RefreshCcwIcon } from "lucide-react"

import { saveWeeklyReviewAction } from "@/actions/reviews"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { getSliderLabel } from "@/lib/clearchoice/catalog"
import {
  weeklyReviewSchema,
  type WeeklyReviewInput,
} from "@/lib/clearchoice/schemas"

const defaultWeeklyReview: WeeklyReviewInput = {
  workPressure: 3,
  financialPressure: 3,
  relationshipStrain: 2,
  stressLoad: 3,
  energyLevel: 3,
  supportStrength: 3,
  wins: "",
  concern: "",
  pendingDecision: "",
}

function ReviewSlider({
  label,
  description,
  value,
  onChange,
}: {
  label: string
  description: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <Field className="rounded-[1rem] bg-muted/40 px-4 py-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <FieldLabel>{label}</FieldLabel>
          <FieldDescription>{description}</FieldDescription>
        </div>
        <div className="rounded-full border ambient-line bg-card px-3 py-1 text-xs text-muted-foreground">
          {getSliderLabel(value)}
        </div>
      </div>
      <Slider
        className="mt-4"
        min={1}
        max={5}
        step={1}
        value={[value]}
        onValueChange={(nextValue) =>
          onChange(Array.isArray(nextValue) ? (nextValue[0] ?? value) : value)
        }
      />
    </Field>
  )
}

export function WeeklyReviewComposer() {
  const router = useRouter()
  const [input, setInput] = useState<WeeklyReviewInput>(defaultWeeklyReview)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const postureLabel = useMemo(() => {
    const total =
      input.workPressure +
      input.financialPressure +
      input.relationshipStrain +
      input.stressLoad -
      input.energyLevel -
      input.supportStrength

    if (total >= 8) {
      return "Compressed week"
    }

    if (total <= 1) {
      return "Mostly steady"
    }

    return "Mixed week"
  }, [
    input.energyLevel,
    input.financialPressure,
    input.relationshipStrain,
    input.stressLoad,
    input.supportStrength,
    input.workPressure,
  ])

  const submit = () => {
    const parsed = weeklyReviewSchema.safeParse(input)

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Could not save the weekly review.")
      return
    }

    setError(null)
    setPending(true)

    startTransition(async () => {
      try {
        await saveWeeklyReviewAction(parsed.data)
        router.push("/dashboard")
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Could not save the weekly review.")
      } finally {
        setPending(false)
      }
    })
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
          <CardHeader>
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
              Weekly review
            </div>
            <CardTitle className="text-3xl italic text-foreground md:text-4xl">
              Refresh the model in one pass
            </CardTitle>
            <CardDescription className="max-w-2xl text-sm leading-6">
              A short weekly check-in keeps the model current without waiting for a big life event or a vague freeform update.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FieldGroup className="grid gap-4 md:grid-cols-2">
              <ReviewSlider
                label="Work pressure"
                description="How overloaded work felt this week."
                value={input.workPressure}
                onChange={(workPressure) => setInput((current) => ({ ...current, workPressure }))}
              />
              <ReviewSlider
                label="Financial pressure"
                description="How compressed money felt this week."
                value={input.financialPressure}
                onChange={(financialPressure) =>
                  setInput((current) => ({ ...current, financialPressure }))
                }
              />
              <ReviewSlider
                label="Relationship strain"
                description="How much friction or dependency strain showed up."
                value={input.relationshipStrain}
                onChange={(relationshipStrain) =>
                  setInput((current) => ({ ...current, relationshipStrain }))
                }
              />
              <ReviewSlider
                label="Stress load"
                description="How elevated your baseline stress felt."
                value={input.stressLoad}
                onChange={(stressLoad) => setInput((current) => ({ ...current, stressLoad }))}
              />
              <ReviewSlider
                label="Energy level"
                description="How much usable energy you had."
                value={input.energyLevel}
                onChange={(energyLevel) => setInput((current) => ({ ...current, energyLevel }))}
              />
              <ReviewSlider
                label="Support strength"
                description="How available your backup support felt."
                value={input.supportStrength}
                onChange={(supportStrength) =>
                  setInput((current) => ({ ...current, supportStrength }))
                }
              />
            </FieldGroup>

            <FieldGroup className="flex flex-col gap-5">
              <Field>
                <FieldLabel htmlFor="wins">What went better than expected?</FieldLabel>
                <Textarea
                  id="wins"
                  rows={3}
                  value={input.wins}
                  onChange={(event) => setInput((current) => ({ ...current, wins: event.target.value }))}
                  placeholder="Optional. A small win, regained stability, a boundary you kept..."
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="concern">What is putting strain on the system?</FieldLabel>
                <Textarea
                  id="concern"
                  rows={3}
                  value={input.concern}
                  onChange={(event) =>
                    setInput((current) => ({ ...current, concern: event.target.value }))
                  }
                  placeholder="Optional. Keep it factual: a bill, a conflict, low sleep, a work deadline..."
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="pending-decision">Is there a decision you may need to evaluate soon?</FieldLabel>
                <Textarea
                  id="pending-decision"
                  rows={3}
                  value={input.pendingDecision}
                  onChange={(event) =>
                    setInput((current) => ({ ...current, pendingDecision: event.target.value }))
                  }
                  placeholder="Optional. Example: whether to take the new role, move, or help family financially."
                />
              </Field>
            </FieldGroup>

            {error ? (
              <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="button" size="lg" className="rounded-full" disabled={pending} onClick={submit}>
                {pending ? "Saving..." : "Save weekly review"}
                <CalendarCheck2Icon />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="rounded-full"
                disabled={pending}
                onClick={() => setInput(defaultWeeklyReview)}
              >
                Reset
                <RefreshCcwIcon />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <aside className="space-y-6">
        <Card className="border-none bg-card/70">
          <CardHeader>
            <CardTitle className="text-xl italic md:text-2xl">Current read</CardTitle>
            <CardDescription>This does not replace a decision analysis. It just keeps the model honest.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
            <div className="rounded-[1rem] bg-muted/45 px-4 py-4">
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Week posture</div>
              <div className="mt-2 text-2xl italic text-foreground">{postureLabel}</div>
            </div>
            <p>The review updates your baseline stress, pressure, energy, and support directly. Use the freeform update flow for bigger one-off life changes.</p>
          </CardContent>
        </Card>

        <Card className="border-none bg-card/70">
          <CardHeader>
            <CardTitle className="text-xl italic md:text-2xl">Why this helps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>Decisions are weakest when the model is old. A quick weekly review reduces false precision.</p>
            <p>It also creates a cleaner habit loop: review, update, then evaluate.</p>
            <Link
              href="/decisions/new"
              className="inline-flex items-center gap-2 text-sm text-primary transition hover:text-primary/80"
            >
              Go to the decision lab
              <ArrowRightIcon className="size-4" />
            </Link>
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}
