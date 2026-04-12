"use client"

import { startTransition, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRightIcon } from "lucide-react"

import { evaluateDecisionAction } from "@/actions/decisions"
import {
  decisionDomainLabels,
  decisionDomainValues,
  decisionTimeframeLabels,
  decisionTimeframeValues,
  urgencyLevelLabels,
  urgencyLevelValues,
} from "@/lib/clearchoice/catalog"
import {
  DECISION_TEMPLATE_IDS,
  decisionQuickTemplates,
  isDecisionTemplateId,
} from "@/lib/clearchoice/quick-templates"
import { decisionInputSchema, type DecisionInput } from "@/lib/clearchoice/schemas"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const defaultDecisionInput: DecisionInput = {
  title: "",
  description: "",
  pros: [],
  cons: [],
  timeframe: null,
  urgency: null,
  domainTags: ["CAREER"],
  userNotes: null,
}

type FixedListInputsProps = {
  label: string
  values: string[]
  slots: number
  placeholder: string
  onChange: (values: string[]) => void
}

function FixedListInputs({
  label,
  values,
  slots,
  placeholder,
  onChange,
}: FixedListInputsProps) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <div className="space-y-3">
        {Array.from({ length: slots }, (_, index) => (
          <Input
            key={`${label}-${index}`}
            value={values[index] ?? ""}
            placeholder={`${placeholder} ${index + 1}`}
            onChange={(event) => {
              const next = [...values]
              next[index] = event.target.value
              onChange(next.filter((value, innerIndex) => innerIndex < slots))
            }}
          />
        ))}
      </div>
    </Field>
  )
}

export function DecisionWorkbench() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const templateAppliedRef = useRef(false)
  const [input, setInput] = useState<DecisionInput>(defaultDecisionInput)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (templateAppliedRef.current) return
    const key = searchParams.get("template")
    if (!isDecisionTemplateId(key)) return
    templateAppliedRef.current = true
    setInput({
      ...defaultDecisionInput,
      ...decisionQuickTemplates[key].input,
    })
  }, [searchParams])

  const applyTemplate = (id: (typeof DECISION_TEMPLATE_IDS)[number]) => {
    setError(null)
    setInput({
      ...defaultDecisionInput,
      ...decisionQuickTemplates[id].input,
    })
  }

  const submit = () => {
    const parsed = decisionInputSchema.safeParse({
      ...input,
      pros: input.pros.filter(Boolean),
      cons: input.cons.filter(Boolean),
      userNotes: input.userNotes?.trim() ? input.userNotes : null,
    })

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please complete the decision form.")
      return
    }

    setError(null)
    setPending(true)

    startTransition(async () => {
      try {
        const result = await evaluateDecisionAction(parsed.data)
        router.push(`/decisions/${result.decisionId}`)
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Could not evaluate decision.")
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
              Decision lab
            </div>
            <CardTitle className="max-w-3xl text-3xl italic text-foreground md:text-5xl">
              Evaluate a decision against your actual life context
            </CardTitle>
            <CardDescription className="max-w-2xl text-sm leading-6">
              ClearChoice does not tell you what to do. It evaluates tradeoffs, fragility, and timing using the life model you have already built.
            </CardDescription>
            <div className="flex flex-wrap gap-2 pt-2">
              {DECISION_TEMPLATE_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyTemplate(id)}
                  className="rounded-full border border-border bg-muted/35 px-3 py-1.5 text-left text-xs text-muted-foreground transition hover:border-primary/25 hover:bg-primary/10 hover:text-foreground"
                  title={decisionQuickTemplates[id].hint}
                >
                  <span className="font-medium text-foreground">{decisionQuickTemplates[id].label}</span>
                  <span className="ml-1.5 text-muted-foreground">· {decisionQuickTemplates[id].hint}</span>
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Field>
              <FieldLabel htmlFor="decision-title">Decision title</FieldLabel>
              <Input
                id="decision-title"
                value={input.title}
                onChange={(event) => setInput((current) => ({ ...current, title: event.target.value }))}
                placeholder="Should I take this job?"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="decision-description">Short description</FieldLabel>
              <Textarea
                id="decision-description"
                rows={7}
                value={input.description}
                onChange={(event) =>
                  setInput((current) => ({ ...current, description: event.target.value }))
                }
                placeholder="Describe the decision, the context, and what feels attractive or risky about it."
              />
            </Field>

            <div className="grid gap-5 md:grid-cols-2">
              <Field>
                <FieldLabel>Timeframe</FieldLabel>
                <Select
                  value={input.timeframe ?? ""}
                  onValueChange={(value) =>
                    setInput((current) => ({
                      ...current,
                      timeframe: value
                        ? (value as DecisionInput["timeframe"])
                        : null,
                    }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Optional" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {decisionTimeframeValues.map((value) => (
                        <SelectItem key={value} value={value}>
                          {decisionTimeframeLabels[value]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Urgency</FieldLabel>
                <Select
                  value={input.urgency ?? ""}
                  onValueChange={(value) =>
                    setInput((current) => ({
                      ...current,
                      urgency: value ? (value as DecisionInput["urgency"]) : null,
                    }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Optional" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {urgencyLevelValues.map((value) => (
                        <SelectItem key={value} value={value}>
                          {urgencyLevelLabels[value]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field>
              <FieldLabel>Domain tags</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {decisionDomainValues.map((value) => {
                  const selected = input.domainTags.includes(value)
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setInput((current) => ({
                          ...current,
                          domainTags: selected
                            ? current.domainTags.filter((item) => item !== value)
                            : [...current.domainTags, value].slice(0, 4),
                        }))
                      }
                      className={cn(
                        "rounded-full border px-4 py-2 text-sm transition",
                        selected
                          ? "border-primary/30 bg-primary/14 text-primary"
                          : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {decisionDomainLabels[value]}
                    </button>
                  )
                })}
              </div>
              <FieldDescription>
                Pick the main systems this decision touches. It helps the engine reason more honestly.
              </FieldDescription>
            </Field>

            <div className="grid gap-5 md:grid-cols-2">
              <FixedListInputs
                label="Possible upside"
                values={input.pros}
                slots={4}
                placeholder="Possible upside"
                onChange={(pros) => setInput((current) => ({ ...current, pros }))}
              />
              <FixedListInputs
                label="Possible downside"
                values={input.cons}
                slots={4}
                placeholder="Possible downside"
                onChange={(cons) => setInput((current) => ({ ...current, cons }))}
              />
            </div>

            <Field>
              <FieldLabel htmlFor="user-notes">Private notes</FieldLabel>
              <Textarea
                id="user-notes"
                rows={4}
                value={input.userNotes ?? ""}
                onChange={(event) =>
                  setInput((current) => ({ ...current, userNotes: event.target.value }))
                }
                placeholder="Optional notes, fears, or details you want stored with the record."
              />
            </Field>

            {error ? (
              <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                size="lg"
                className="rounded-full"
                disabled={pending}
                onClick={submit}
              >
                {pending ? "Evaluating..." : "Evaluate decision"}
                <ArrowRightIcon />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <aside className="space-y-6">
        <Card className="border-none bg-card/70">
          <CardHeader>
            <CardTitle className="text-xl italic md:text-2xl">What you will get</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>A net assessment that separates upside from timing risk.</p>
            <p>Domain-by-domain breakdowns across money, work, relationships, health, and goals.</p>
            <p>Conditions that would make the decision safer before you act.</p>
          </CardContent>
        </Card>

        <Card className="border-none bg-card/70">
          <CardHeader>
            <CardTitle className="text-xl italic md:text-2xl">What this is not</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>Not therapy.</p>
            <p>Not financial advice.</p>
            <p>Not a confidence machine. It will surface uncertainty when your model is stale or incomplete.</p>
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}
