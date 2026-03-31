"use client"

import { startTransition, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "lucide-react"

import { saveOnboardingAction } from "@/actions/onboarding"
import {
  coreValueLabels,
  coreValueValues,
  debtRangeLabels,
  debtRangeValues,
  employmentTypeLabels,
  employmentTypeValues,
  expenseRangeLabels,
  expenseRangeValues,
  getSliderLabel,
  incomeRangeLabels,
  incomeRangeValues,
  relationshipStatusLabels,
  relationshipStatusValues,
  savingsRangeLabels,
  savingsRangeValues,
  workHoursBandLabels,
  workHoursBandValues,
} from "@/lib/clearchoice/catalog"
import {
  defaultOnboardingInput,
  onboardingSchema,
  type OnboardingInput,
} from "@/lib/clearchoice/schemas"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type FixedListInputsProps = {
  label: string
  values: string[]
  slots: number
  onChange: (values: string[]) => void
  placeholder: string
}

function FixedListInputs({
  label,
  values,
  slots,
  onChange,
  placeholder,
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
              onChange(next.filter((item, itemIndex) => itemIndex < slots))
            }}
          />
        ))}
      </div>
    </Field>
  )
}

type SliderFieldProps = {
  label: string
  description: string
  value: number
  onChange: (value: number) => void
}

function SliderField({ label, description, value, onChange }: SliderFieldProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-foreground">{label}</div>
          <div className="text-xs leading-5 text-muted-foreground">{description}</div>
        </div>
        <div className="rounded-full border ambient-line bg-muted px-3 py-1 text-xs text-muted-foreground">
          {getSliderLabel(value)}
        </div>
      </div>
      <Slider
        value={[value]}
        min={1}
        max={5}
        onValueChange={(nextValue) =>
          onChange(Array.isArray(nextValue) ? (nextValue[0] ?? value) : nextValue)
        }
      />
    </div>
  )
}

const steps = [
  {
    id: "work",
    title: "Work and career",
    description: "Current role, load, stability, and trajectory.",
  },
  {
    id: "finance",
    title: "Finances",
    description: "Buffers, pressure points, and recurring constraints.",
  },
  {
    id: "relationships",
    title: "Relationships",
    description: "Support, strain, and dependency load.",
  },
  {
    id: "health",
    title: "Health and routine",
    description: "Energy, stress, and system stability.",
  },
  {
    id: "goals",
    title: "Goals and values",
    description: "What matters most and what cannot bend.",
  },
  {
    id: "tendencies",
    title: "Personal tendencies",
    description: "Patterns that shape decision quality under pressure.",
  },
] as const

type StepId = (typeof steps)[number]["id"]

export function OnboardingWizard({
  initialValue = defaultOnboardingInput,
  mode = "onboarding",
  initialStepId,
}: {
  initialValue?: OnboardingInput
  mode?: "onboarding" | "edit"
  initialStepId?: StepId
}) {
  const router = useRouter()
  const startingIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === initialStepId),
  )
  const [stepIndex, setStepIndex] = useState(startingIndex)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [input, setInput] = useState<OnboardingInput>(initialValue)

  const currentStep = steps[stepIndex]
  const stepProgress = ((stepIndex + 1) / steps.length) * 100

  const missingCount = useMemo(() => {
    return [
      input.displayName,
      input.work.jobTitle,
      ...input.work.careerGoals,
      ...input.goals.shortTermGoals,
      ...input.goals.longTermGoals,
    ].filter((value) => !value || !String(value).trim()).length
  }, [input])

  const updateSection = <K extends keyof OnboardingInput>(
    key: K,
    value: OnboardingInput[K],
  ) => {
    setInput((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = () => {
    const parsed = onboardingSchema.safeParse({
      ...input,
      work: {
        ...input.work,
        careerGoals: input.work.careerGoals.filter(Boolean),
      },
      finance: {
        ...input.finance,
        upcomingMajorExpenses: input.finance.upcomingMajorExpenses.filter(Boolean),
      },
      goals: {
        ...input.goals,
        shortTermGoals: input.goals.shortTermGoals.filter(Boolean),
        longTermGoals: input.goals.longTermGoals.filter(Boolean),
        nonNegotiables: input.goals.nonNegotiables.filter(Boolean),
      },
    })

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please finish the required fields.")
      return
    }

    setError(null)
    setPending(true)
    startTransition(async () => {
      try {
        await saveOnboardingAction(parsed.data)
        router.push("/dashboard")
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Could not save onboarding.")
      } finally {
        setPending(false)
      }
    })
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[19rem_minmax(0,1fr)] xl:gap-8">
      <aside className="space-y-4 xl:space-y-6">
        <Card className="border-none bg-card/70 px-1 py-2 surface-shadow">
          <CardHeader className="space-y-3 pb-2">
            <div className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
              {mode === "edit" ? "Profile refresh" : "Onboarding progress"}
            </div>
            <CardTitle className="text-2xl italic text-foreground md:text-3xl">
              {mode === "edit" ? "Edit the life model" : "Build the initial life model"}
            </CardTitle>
            <CardDescription className="text-sm leading-6">
              {mode === "edit"
                ? "Make direct structural changes when a domain needs a fuller pass."
                : "Move one domain at a time. You can refine the model later."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${stepProgress}%` }}
                />
              </div>
              <div className="text-xs text-muted-foreground">
                Step {stepIndex + 1} of {steps.length}
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 md:block md:space-y-2">
              {steps.map((step, index) => {
                const active = index === stepIndex
                const complete = index < stepIndex
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setStepIndex(index)}
                    className={cn(
                      "flex min-w-[13rem] flex-1 items-start gap-3 rounded-2xl px-3 py-3 text-left transition md:min-w-0 md:w-full",
                      active
                        ? "bg-primary/12 text-foreground accent-ring"
                        : "hover:bg-muted/70",
                    )}
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex size-7 items-center justify-center rounded-full border text-xs",
                        complete
                          ? "border-primary/30 bg-primary/16 text-primary"
                          : active
                            ? "border-primary/30 bg-primary/16 text-primary"
                            : "border-border text-muted-foreground",
                      )}
                    >
                      {complete ? <CheckIcon className="size-3" /> : index + 1}
                    </div>
                    <div>
                      <div className="text-sm text-foreground">{step.title}</div>
                      <div className="hidden text-xs leading-5 text-muted-foreground md:block">
                        {step.description}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none bg-card/60">
          <CardHeader>
            <CardTitle className="text-xl italic">Model hygiene</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>Missing short answers right now: {missingCount}</p>
            <p>Sliders are coarse on purpose. This is a structural model, not a personality test.</p>
            <p>You will be able to update the model after onboarding using natural-language changes.</p>
          </CardContent>
        </Card>
      </aside>

      <div className="space-y-6">
        <header className="space-y-4">
          <div className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
            Current step
          </div>
          <h1 className="max-w-3xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
            {currentStep.title}
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            {currentStep.description}
          </p>
        </header>

        <Card className="border-none bg-card/80 px-1 py-2 surface-shadow">
          <CardContent className="space-y-6 pt-5 sm:space-y-8">
            {currentStep.id === "work" ? (
              <FieldGroup className="grid gap-5 md:grid-cols-2">
                <Field className="md:col-span-2">
                  <FieldLabel htmlFor="display-name">What should ClearChoice call you?</FieldLabel>
                  <Input
                    id="display-name"
                    value={input.displayName}
                    onChange={(event) => updateSection("displayName", event.target.value)}
                    placeholder="Your first name or initials"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="job-title">Job title</FieldLabel>
                  <Input
                    id="job-title"
                    value={input.work.jobTitle}
                    onChange={(event) =>
                      updateSection("work", { ...input.work, jobTitle: event.target.value })
                    }
                    placeholder="Product manager, PhD student, founder..."
                  />
                </Field>
                <Field>
                  <FieldLabel>Employment type</FieldLabel>
                  <Select
                    value={input.work.employmentType}
                    onValueChange={(value) =>
                      updateSection("work", {
                        ...input.work,
                        employmentType: value as OnboardingInput["work"]["employmentType"],
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {employmentTypeValues.map((value) => (
                          <SelectItem key={value} value={value}>
                            {employmentTypeLabels[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="income-sources">Income sources</FieldLabel>
                  <Input
                    id="income-sources"
                    type="number"
                    min={1}
                    max={6}
                    value={input.work.incomeSources}
                    onChange={(event) =>
                      updateSection("work", {
                        ...input.work,
                        incomeSources: Number(event.target.value || 1),
                      })
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel>Approximate income</FieldLabel>
                  <Select
                    value={input.work.approximateIncome}
                    onValueChange={(value) =>
                      updateSection("work", {
                        ...input.work,
                        approximateIncome: value as OnboardingInput["work"]["approximateIncome"],
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {incomeRangeValues.map((value) => (
                          <SelectItem key={value} value={value}>
                            {incomeRangeLabels[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field className="md:col-span-2">
                  <FieldLabel>Work hours</FieldLabel>
                  <Select
                    value={input.work.workHoursBand}
                    onValueChange={(value) =>
                      updateSection("work", {
                        ...input.work,
                        workHoursBand: value as OnboardingInput["work"]["workHoursBand"],
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {workHoursBandValues.map((value) => (
                          <SelectItem key={value} value={value}>
                            {workHoursBandLabels[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <FixedListInputs
                  label="Career goals"
                  values={input.work.careerGoals}
                  slots={3}
                  placeholder="Career goal"
                  onChange={(careerGoals) => updateSection("work", { ...input.work, careerGoals })}
                />
                <div className="space-y-6 md:col-span-2">
                  <SliderField
                    label="Job stability"
                    description="How predictable and durable does this work situation feel?"
                    value={input.work.jobStability}
                    onChange={(jobStability) =>
                      updateSection("work", { ...input.work, jobStability })
                    }
                  />
                  <SliderField
                    label="Burnout level"
                    description="How overloaded or depleted do you feel because of work?"
                    value={input.work.burnoutLevel}
                    onChange={(burnoutLevel) =>
                      updateSection("work", { ...input.work, burnoutLevel })
                    }
                  />
                  <SliderField
                    label="Job satisfaction"
                    description="How aligned does this work feel with your preferences and goals?"
                    value={input.work.jobSatisfaction}
                    onChange={(jobSatisfaction) =>
                      updateSection("work", { ...input.work, jobSatisfaction })
                    }
                  />
                  <SliderField
                    label="Work flexibility"
                    description="How much room does your job give you to handle unexpected life changes?"
                    value={input.work.workFlexibility}
                    onChange={(workFlexibility) =>
                      updateSection("work", { ...input.work, workFlexibility })
                    }
                  />
                </div>
              </FieldGroup>
            ) : null}

            {currentStep.id === "finance" ? (
              <FieldGroup className="grid gap-5 md:grid-cols-2">
                <Field>
                  <FieldLabel>Monthly income range</FieldLabel>
                  <Select
                    value={input.finance.monthlyIncomeRange}
                    onValueChange={(value) =>
                      updateSection("finance", {
                        ...input.finance,
                        monthlyIncomeRange:
                          value as OnboardingInput["finance"]["monthlyIncomeRange"],
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {incomeRangeValues.map((value) => (
                          <SelectItem key={value} value={value}>
                            {incomeRangeLabels[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Monthly fixed expenses</FieldLabel>
                  <Select
                    value={input.finance.monthlyFixedExpensesRange}
                    onValueChange={(value) =>
                      updateSection("finance", {
                        ...input.finance,
                        monthlyFixedExpensesRange:
                          value as OnboardingInput["finance"]["monthlyFixedExpensesRange"],
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {expenseRangeValues.map((value) => (
                          <SelectItem key={value} value={value}>
                            {expenseRangeLabels[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Debt level</FieldLabel>
                  <Select
                    value={input.finance.debtLevel}
                    onValueChange={(value) =>
                      updateSection("finance", {
                        ...input.finance,
                        debtLevel: value as OnboardingInput["finance"]["debtLevel"],
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {debtRangeValues.map((value) => (
                          <SelectItem key={value} value={value}>
                            {debtRangeLabels[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Savings range</FieldLabel>
                  <Select
                    value={input.finance.savingsRange}
                    onValueChange={(value) =>
                      updateSection("finance", {
                        ...input.finance,
                        savingsRange: value as OnboardingInput["finance"]["savingsRange"],
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {savingsRangeValues.map((value) => (
                          <SelectItem key={value} value={value}>
                            {savingsRangeLabels[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="financial-dependents">Financial dependents</FieldLabel>
                  <Input
                    id="financial-dependents"
                    type="number"
                    min={0}
                    max={8}
                    value={input.finance.financialDependents}
                    onChange={(event) =>
                      updateSection("finance", {
                        ...input.finance,
                        financialDependents: Number(event.target.value || 0),
                      })
                    }
                  />
                </Field>
                <FixedListInputs
                  label="Upcoming major expenses"
                  values={input.finance.upcomingMajorExpenses}
                  slots={4}
                  placeholder="Expense"
                  onChange={(upcomingMajorExpenses) =>
                    updateSection("finance", { ...input.finance, upcomingMajorExpenses })
                  }
                />
                <div className="space-y-6 md:col-span-2">
                  <SliderField
                    label="Financial stress"
                    description="How heavy does money pressure feel right now?"
                    value={input.finance.financialStressLevel}
                    onChange={(financialStressLevel) =>
                      updateSection("finance", { ...input.finance, financialStressLevel })
                    }
                  />
                  <SliderField
                    label="Overall financial slack"
                    description="How much room exists between current obligations and what your system can absorb?"
                    value={input.finance.overallSlack}
                    onChange={(overallSlack) =>
                      updateSection("finance", { ...input.finance, overallSlack })
                    }
                  />
                </div>
              </FieldGroup>
            ) : null}

            {currentStep.id === "relationships" ? (
              <FieldGroup className="grid gap-5 md:grid-cols-2">
                <Field className="md:col-span-2">
                  <FieldLabel>Relationship status</FieldLabel>
                  <Select
                    value={input.relationships.relationshipStatus}
                    onValueChange={(value) =>
                      updateSection("relationships", {
                        ...input.relationships,
                        relationshipStatus:
                          value as OnboardingInput["relationships"]["relationshipStatus"],
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {relationshipStatusValues.map((value) => (
                          <SelectItem key={value} value={value}>
                            {relationshipStatusLabels[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field className="md:col-span-2">
                  <FieldLabel htmlFor="dependency-summary">
                    Who depends on you emotionally or financially?
                  </FieldLabel>
                  <Textarea
                    id="dependency-summary"
                    rows={4}
                    value={input.relationships.dependencySummary}
                    onChange={(event) =>
                      updateSection("relationships", {
                        ...input.relationships,
                        dependencySummary: event.target.value,
                      })
                    }
                  />
                  <FieldDescription>
                    Keep it short. This is about real dependency load, not every close tie.
                  </FieldDescription>
                </Field>
                <div className="space-y-6 md:col-span-2">
                  <SliderField
                    label="Family obligations"
                    description="How heavy are the ongoing obligations connected to family right now?"
                    value={input.relationships.familyObligations}
                    onChange={(familyObligations) =>
                      updateSection("relationships", { ...input.relationships, familyObligations })
                    }
                  />
                  <SliderField
                    label="Caregiving responsibilities"
                    description="How much direct care work or coordination do you carry?"
                    value={input.relationships.caregivingResponsibilities}
                    onChange={(caregivingResponsibilities) =>
                      updateSection("relationships", {
                        ...input.relationships,
                        caregivingResponsibilities,
                      })
                    }
                  />
                  <SliderField
                    label="Support system strength"
                    description="If something changed quickly, how much reliable backup would you have?"
                    value={input.relationships.supportSystemStrength}
                    onChange={(supportSystemStrength) =>
                      updateSection("relationships", {
                        ...input.relationships,
                        supportSystemStrength,
                      })
                    }
                  />
                  <SliderField
                    label="Social connectedness"
                    description="How connected do you currently feel to people you trust?"
                    value={input.relationships.socialConnectedness}
                    onChange={(socialConnectedness) =>
                      updateSection("relationships", {
                        ...input.relationships,
                        socialConnectedness,
                      })
                    }
                  />
                  <SliderField
                    label="Relationship strain level"
                    description="How much interpersonal tension is already in the system?"
                    value={input.relationships.relationshipStrainLevel}
                    onChange={(relationshipStrainLevel) =>
                      updateSection("relationships", {
                        ...input.relationships,
                        relationshipStrainLevel,
                      })
                    }
                  />
                </div>
              </FieldGroup>
            ) : null}

            {currentStep.id === "health" ? (
              <div className="space-y-6">
                <SliderField
                  label="Sleep quality"
                  description="How restorative has sleep been recently?"
                  value={input.health.sleepQuality}
                  onChange={(sleepQuality) =>
                    updateSection("health", { ...input.health, sleepQuality })
                  }
                />
                <SliderField
                  label="Exercise consistency"
                  description="How reliably are you moving your body in a way that supports you?"
                  value={input.health.exerciseConsistency}
                  onChange={(exerciseConsistency) =>
                    updateSection("health", { ...input.health, exerciseConsistency })
                  }
                />
                <SliderField
                  label="Stress level"
                  description="How much pressure is your system carrying right now?"
                  value={input.health.stressLevel}
                  onChange={(stressLevel) =>
                    updateSection("health", { ...input.health, stressLevel })
                  }
                />
                <SliderField
                  label="Energy level"
                  description="How much usable energy do you have on a typical week?"
                  value={input.health.energyLevel}
                  onChange={(energyLevel) =>
                    updateSection("health", { ...input.health, energyLevel })
                  }
                />
                <SliderField
                  label="Routine stability"
                  description="How stable is your day-to-day rhythm right now?"
                  value={input.health.routineStability}
                  onChange={(routineStability) =>
                    updateSection("health", { ...input.health, routineStability })
                  }
                />
                <SliderField
                  label="Chaos vs structure"
                  description="How structured does life feel overall?"
                  value={input.health.lifeStructure}
                  onChange={(lifeStructure) =>
                    updateSection("health", { ...input.health, lifeStructure })
                  }
                />
              </div>
            ) : null}

            {currentStep.id === "goals" ? (
              <FieldGroup className="grid gap-5 md:grid-cols-2">
                <FixedListInputs
                  label="Top short-term goals"
                  values={input.goals.shortTermGoals}
                  slots={3}
                  placeholder="Short-term goal"
                  onChange={(shortTermGoals) =>
                    updateSection("goals", { ...input.goals, shortTermGoals })
                  }
                />
                <FixedListInputs
                  label="Top long-term goals"
                  values={input.goals.longTermGoals}
                  slots={3}
                  placeholder="Long-term goal"
                  onChange={(longTermGoals) =>
                    updateSection("goals", { ...input.goals, longTermGoals })
                  }
                />
                <Field className="md:col-span-2">
                  <FieldLabel>What matters most right now?</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {coreValueValues.map((value) => {
                      const selected = input.goals.coreValues.includes(value)
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            const next = selected
                              ? input.goals.coreValues.filter((item) => item !== value)
                              : [...input.goals.coreValues, value].slice(0, 3)
                            updateSection("goals", { ...input.goals, coreValues: next })
                          }}
                          className={cn(
                            "rounded-full border px-4 py-2 text-sm transition",
                            selected
                              ? "border-primary/30 bg-primary/14 text-primary"
                              : "border-border bg-muted/50 text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {coreValueLabels[value]}
                        </button>
                      )
                    })}
                  </div>
                  <FieldDescription>Pick up to three. These become constraints in future evaluations.</FieldDescription>
                </Field>
                <FixedListInputs
                  label="Non-negotiables"
                  values={input.goals.nonNegotiables}
                  slots={4}
                  placeholder="Non-negotiable"
                  onChange={(nonNegotiables) =>
                    updateSection("goals", { ...input.goals, nonNegotiables })
                  }
                />
              </FieldGroup>
            ) : null}

            {currentStep.id === "tendencies" ? (
              <div className="space-y-6">
                <SliderField
                  label="Tendency to overcommit"
                  description="How often do you say yes faster than your actual bandwidth allows?"
                  value={input.tendencies.overcommitment}
                  onChange={(overcommitment) =>
                    updateSection("tendencies", { ...input.tendencies, overcommitment })
                  }
                />
                <SliderField
                  label="Tendency to avoid hard decisions"
                  description="How likely are you to delay a necessary but uncomfortable choice?"
                  value={input.tendencies.avoidHardDecisions}
                  onChange={(avoidHardDecisions) =>
                    updateSection("tendencies", { ...input.tendencies, avoidHardDecisions })
                  }
                />
                <SliderField
                  label="Impulsive under stress"
                  description="How likely are you to act quickly when pressure spikes?"
                  value={input.tendencies.impulsiveUnderStress}
                  onChange={(impulsiveUnderStress) =>
                    updateSection("tendencies", { ...input.tendencies, impulsiveUnderStress })
                  }
                />
                <SliderField
                  label="Stay too long in bad situations"
                  description="How likely are you to remain in something harmful because change feels costly?"
                  value={input.tendencies.stayTooLong}
                  onChange={(stayTooLong) =>
                    updateSection("tendencies", { ...input.tendencies, stayTooLong })
                  }
                />
                <SliderField
                  label="Prioritize others at your own expense"
                  description="How often do you give away your own buffers to keep others okay?"
                  value={input.tendencies.prioritizeOthers}
                  onChange={(prioritizeOthers) =>
                    updateSection("tendencies", { ...input.tendencies, prioritizeOthers })
                  }
                />
                <SliderField
                  label="Comfort with risk"
                  description="How comfortable are you with ambiguity and downside variance?"
                  value={input.tendencies.riskComfort}
                  onChange={(riskComfort) =>
                    updateSection("tendencies", { ...input.tendencies, riskComfort })
                  }
                />
                <SliderField
                  label="Underestimate time burden"
                  description="How often do you miss the real overhead of a new commitment?"
                  value={input.tendencies.underestimateTimeBurden}
                  onChange={(underestimateTimeBurden) =>
                    updateSection("tendencies", {
                      ...input.tendencies,
                      underestimateTimeBurden,
                    })
                  }
                />
              </div>
            ) : null}
          </CardContent>
        </Card>

        {error ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm leading-6 text-muted-foreground">
            {mode === "edit"
              ? "Changes save back into the model directly. Use this for fuller profile refreshes."
              : "ClearChoice never mutates your model without explicit input. You can edit any of this later."}
          </div>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((current) => Math.max(0, current - 1))}
            >
              <ArrowLeftIcon />
              Back
            </Button>
            {stepIndex < steps.length - 1 ? (
              <Button
                type="button"
                size="lg"
                className="rounded-full"
                onClick={() => {
                  setError(null)
                  setStepIndex((current) => Math.min(steps.length - 1, current + 1))
                }}
              >
                Next
                <ArrowRightIcon />
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                className="rounded-full"
                disabled={pending}
                onClick={handleSubmit}
              >
                {pending
                  ? "Saving model..."
                  : mode === "edit"
                    ? "Save changes"
                    : "Save life model"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
