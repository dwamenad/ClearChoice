"use client"

import { startTransition, useState } from "react"

import { saveOutcomeReflectionAction } from "@/actions/decisions"
import { outcomeReflectionLabels, outcomeReflectionValues } from "@/lib/clearchoice/catalog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

export function OutcomeReflectionForm({
  decisionId,
  initialRating,
  initialReflection,
}: {
  decisionId: string
  initialRating?: string | null
  initialReflection?: string | null
}) {
  const [rating, setRating] = useState(initialRating ?? "")
  const [reflection, setReflection] = useState(initialReflection ?? "")
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const save = () => {
    setPending(true)
    setMessage(null)

    startTransition(async () => {
      try {
        await saveOutcomeReflectionAction(decisionId, {
          outcomeRating: rating as (typeof outcomeReflectionValues)[number],
          outcomeReflection: reflection,
        })
        setMessage("Outcome reflection saved.")
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not save the reflection.")
      } finally {
        setPending(false)
      }
    })
  }

  return (
    <Card className="border-none bg-card/70">
      <CardHeader>
        <CardTitle className="text-2xl italic">What happened?</CardTitle>
        <CardDescription>
          Record the real outcome later. This lays the groundwork for pattern learning without pretending the engine already knows.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <Field>
          <FieldLabel>Outcome rating</FieldLabel>
          <Select value={rating} onValueChange={(value) => setRating(value ?? "")}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select an outcome" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {outcomeReflectionValues.map((value) => (
                  <SelectItem key={value} value={value}>
                    {outcomeReflectionLabels[value]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Outcome reflection</FieldLabel>
          <Textarea
            rows={5}
            value={reflection}
            onChange={(event) => setReflection(event.target.value)}
            placeholder="What actually happened? What was different from the forecast?"
          />
        </Field>

        {message ? (
          <div className="rounded-2xl border ambient-line bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
            {message}
          </div>
        ) : null}

        <Button
          type="button"
          size="lg"
          className="rounded-full"
          disabled={pending || !rating || reflection.trim().length < 6}
          onClick={save}
        >
          {pending ? "Saving..." : "Save reflection"}
        </Button>
      </CardContent>
    </Card>
  )
}
