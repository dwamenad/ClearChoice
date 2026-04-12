"use client"

import { useMemo, useState, useTransition } from "react"
import { ShieldCheckIcon, TriangleAlertIcon } from "lucide-react"

import { updateRiskProfileAction } from "@/actions/settings"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Slider } from "@/components/ui/slider"
import {
  describeRiskProfile,
  resolveRiskProfile,
} from "@/lib/clearchoice/risk-profile"

type RiskSettingsProps = {
  initialValue: {
    stabilityImportance: number
    capacityImportance: number
    fragilityImportance: number
  }
}

function ImportanceSlider({
  label,
  hint,
  value,
  onChange,
}: {
  label: string
  hint: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <Field className="rounded-[1rem] bg-muted/35 px-4 py-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <FieldLabel>{label}</FieldLabel>
          <FieldDescription>{hint}</FieldDescription>
        </div>
        <div className="rounded-full border ambient-line bg-card px-3 py-1 text-xs text-muted-foreground">
          {value}/10
        </div>
      </div>
      <Slider
        className="mt-4"
        min={1}
        max={10}
        step={1}
        value={[value]}
        onValueChange={(nextValue) => onChange(Array.isArray(nextValue) ? (nextValue[0] ?? value) : value)}
      />
    </Field>
  )
}

export function RiskSettings({ initialValue }: RiskSettingsProps) {
  const [value, setValue] = useState(initialValue)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const profile = useMemo(() => resolveRiskProfile(value), [value])
  const summary = useMemo(() => describeRiskProfile(value), [value])

  const save = () => {
    setMessage(null)
    setError(null)

    startTransition(async () => {
      try {
        await updateRiskProfileAction({
          stabilityImportance: value.stabilityImportance,
          capacityImportance: value.capacityImportance,
          fragilityImportance: value.fragilityImportance,
        })
        setMessage("Risk profile saved. New evaluations will use this weighting.")
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Could not save risk profile.")
      }
    })
  }

  return (
    <Card className="border-none bg-card/70">
      <CardHeader>
        <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
          Decision weighting
        </div>
        <CardTitle className="text-2xl italic text-foreground md:text-3xl">
          Personal risk profile
        </CardTitle>
        <CardDescription>
          Set how heavily ClearChoice should weight stability, adaptability, and downside sensitivity when judging decisions.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <FieldGroup className="flex flex-col gap-4">
          <ImportanceSlider
            label="Stability importance"
            hint="Use a higher value if preserving structural steadiness matters more than upside."
            value={value.stabilityImportance}
            onChange={(stabilityImportance) =>
              setValue((current) => ({ ...current, stabilityImportance }))
            }
          />
          <ImportanceSlider
            label="Adaptability importance"
            hint="Use a higher value if flexibility and your ability to pivot deserve more credit."
            value={value.capacityImportance}
            onChange={(capacityImportance) =>
              setValue((current) => ({ ...current, capacityImportance }))
            }
          />
          <ImportanceSlider
            label="Fragility sensitivity"
            hint="Use a higher value if you want layered downside and cascading risk to be judged more harshly."
            value={value.fragilityImportance}
            onChange={(fragilityImportance) =>
              setValue((current) => ({ ...current, fragilityImportance }))
            }
          />
        </FieldGroup>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["Stability", profile.weights.stability],
            ["Adaptability", profile.weights.capacity],
            ["Fragility", profile.weights.fragility],
          ].map(([label, weight]) => (
            <div key={String(label)} className="rounded-[1rem] bg-muted/45 px-4 py-4">
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                {label}
              </div>
              <div className="mt-2 text-2xl italic text-foreground">
                {Math.round(Number(weight) * 100)}%
              </div>
            </div>
          ))}
        </div>

        <Alert>
          <ShieldCheckIcon />
          <AlertTitle>{summary.title}</AlertTitle>
          <AlertDescription>{summary.description}</AlertDescription>
        </Alert>

        {message ? (
          <Alert>
            <ShieldCheckIcon />
            <AlertTitle>Saved</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        ) : null}

        {error ? (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            className="rounded-full"
            disabled={pending}
            onClick={save}
          >
            {pending ? "Saving..." : "Save risk profile"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            disabled={pending}
            onClick={() =>
              setValue({
                stabilityImportance: 5,
                capacityImportance: 5,
                fragilityImportance: 5,
              })
            }
          >
            Reset to balanced
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
