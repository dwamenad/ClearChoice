"use client"

import { startTransition, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { ArrowRightIcon, BrainCircuitIcon, CheckCheckIcon } from "lucide-react"

import { confirmLifeUpdateAction, parseLifeUpdateAction } from "@/actions/updates"
import {
  UPDATE_TEMPLATE_IDS,
  isUpdateTemplateId,
  updateQuickTemplates,
} from "@/lib/clearchoice/quick-templates"
import type { ParsedLifeUpdate } from "@/lib/clearchoice/schemas"
import { decisionDomainLabels } from "@/lib/clearchoice/catalog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

export function UpdateComposer() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const templateAppliedRef = useRef(false)
  const [rawInput, setRawInput] = useState("")
  const [pending, setPending] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [parsed, setParsed] = useState<ParsedLifeUpdate | null>(null)

  useEffect(() => {
    if (templateAppliedRef.current) return
    const key = searchParams.get("template")
    if (!isUpdateTemplateId(key)) return
    templateAppliedRef.current = true
    setRawInput(updateQuickTemplates[key].text)
  }, [searchParams])

  const applyUpdateTemplate = (id: (typeof UPDATE_TEMPLATE_IDS)[number]) => {
    setError(null)
    setParsed(null)
    setRawInput(updateQuickTemplates[id].text)
  }

  const runParse = () => {
    setPending(true)
    setError(null)

    startTransition(async () => {
      try {
        const result = await parseLifeUpdateAction(rawInput)
        setParsed(result)
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Could not parse the update.")
      } finally {
        setPending(false)
      }
    })
  }

  const confirmUpdate = () => {
    if (!parsed) return

    setConfirming(true)
    setError(null)

    startTransition(async () => {
      try {
        await confirmLifeUpdateAction(parsed)
        router.push("/dashboard")
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Could not save the update.")
      } finally {
        setConfirming(false)
      }
    })
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
          <CardHeader>
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
              Add update
            </div>
            <CardTitle className="text-3xl italic text-foreground md:text-4xl">
              Tell ClearChoice what changed
            </CardTitle>
            <CardDescription className="max-w-2xl text-sm leading-6">
              Write naturally. The parser will propose structured changes, but nothing is saved until you confirm.
            </CardDescription>
            <div className="flex flex-wrap gap-2 pt-2">
              {UPDATE_TEMPLATE_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyUpdateTemplate(id)}
                  className="rounded-full border border-border bg-muted/35 px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/25 hover:bg-primary/10"
                >
                  {updateQuickTemplates[id].label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <Field>
              <FieldLabel htmlFor="life-update">Life update</FieldLabel>
              <Textarea
                id="life-update"
                rows={8}
                value={rawInput}
                onChange={(event) => setRawInput(event.target.value)}
                placeholder="Examples: My rent increased, I started dating someone, I paid off a credit card, my stress has been high..."
              />
              <FieldDescription>
                Keep it factual. If it is really a future choice, you can still capture it here, but the decision lab is usually the better place.
              </FieldDescription>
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
                disabled={pending || rawInput.trim().length < 12}
                onClick={runParse}
              >
                {pending ? "Parsing..." : "Parse update"}
                <BrainCircuitIcon />
              </Button>
              {parsed ? (
                <Button type="button" variant="outline" size="lg" onClick={() => setParsed(null)}>
                  Reset preview
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {parsed ? (
          <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
            <CardHeader>
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                Structured interpretation
              </div>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">
                Review before saving
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                {parsed.parsedSummary}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {parsed.detectedDomains.map((domain) => (
                  <span
                    key={domain}
                    className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary"
                  >
                    {decisionDomainLabels[domain]}
                  </span>
                ))}
              </div>

              <div className="space-y-3">
                {parsed.suggestedChanges.map((change) => (
                  <div key={`${change.field}-${change.label}`} className="rounded-[1.25rem] border ambient-line bg-muted/50 px-4 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm text-foreground">{change.label}</div>
                        <div className="mt-1 text-xs leading-5 text-muted-foreground">
                          {change.explanation}
                        </div>
                      </div>
                      <div className="rounded-full bg-card px-3 py-1 text-xs text-muted-foreground">
                        {decisionDomainLabels[change.domain]}
                      </div>
                    </div>
                    <div className="mt-3 rounded-xl border ambient-line bg-card px-3 py-2 text-sm text-foreground">
                      Proposed value: {Array.isArray(change.nextValue) ? change.nextValue.join(", ") : String(change.nextValue)}
                    </div>
                  </div>
                ))}
              </div>

              {parsed.uncertainty.length > 0 ? (
                <div className="rounded-[1.25rem] border border-amber-500/20 bg-amber-500/8 px-4 py-4 text-sm text-amber-100">
                  <div className="text-xs tracking-[0.18em] uppercase text-amber-200/80">
                    Uncertainty
                  </div>
                  <ul className="mt-2 space-y-2">
                    {parsed.uncertainty.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  type="button"
                  size="lg"
                  className="rounded-full"
                  disabled={confirming}
                  onClick={confirmUpdate}
                >
                  {confirming ? "Saving..." : "Confirm and save"}
                  <CheckCheckIcon />
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={() => setParsed(null)}>
                  Edit input
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <aside className="space-y-6">
        <Card className="border-none bg-card/70">
          <CardHeader>
            <CardTitle className="text-xl italic md:text-2xl">Good update examples</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>“I got a new job and the hours are less predictable.”</p>
            <p>“My rent increased and my savings are thinner than they were.”</p>
            <p>“My relationship is under strain and I’ve been sleeping poorly.”</p>
          </CardContent>
        </Card>

        <Card className="border-none bg-card/70">
          <CardHeader>
            <CardTitle className="text-xl italic md:text-2xl">Why confirmation matters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>ClearChoice uses structured state. A wrong update distorts future decision analyses.</p>
            <p>The parser is allowed to assist, not to silently rewrite your model.</p>
            <div className="flex flex-col gap-2">
              <Link
                href="/reviews/weekly"
                className="inline-flex items-center gap-2 text-sm text-primary transition hover:text-primary/80"
              >
                Use weekly review for baseline drift
                <ArrowRightIcon className="size-4" />
              </Link>
              <Link
                href="/decisions/new"
                className="inline-flex items-center gap-2 text-sm text-primary transition hover:text-primary/80"
              >
                Use the decision lab instead
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}
