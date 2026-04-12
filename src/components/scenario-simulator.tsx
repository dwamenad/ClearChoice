"use client"

import { useMemo, useState } from "react"
import { RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import type { DecisionInput } from "@/lib/clearchoice/schemas"
import {
  simulateDecisionScenario,
  type DecisionEvaluation,
  type DecisionScenarioInput,
  type ScoringProfileLike,
} from "@/lib/clearchoice/scoring"

type ScenarioSimulatorProps = {
  profile: ScoringProfileLike
  decisionInput: DecisionInput
  baseline: Pick<
    DecisionEvaluation,
    | "netAssessment"
    | "summary"
    | "lifeStabilityScore"
    | "adaptiveCapacityScore"
    | "decisionFragilityScore"
    | "decisionFitScore"
    | "goalAlignmentScore"
  >
}

const defaultScenario: DecisionScenarioInput = {
  incomeShockPercent: 0,
  costPressureShift: 0,
  stressShift: 0,
  supportShift: 0,
  timeDemandShift: 0,
}

function deltaLabel(next: number, baseline: number) {
  const delta = Math.round(next - baseline)
  if (delta === 0) return "No change"
  return `${delta > 0 ? "+" : ""}${delta}`
}

function toneClass(next: number, baseline: number, invert = false) {
  const delta = next - baseline

  if ((invert ? delta < 0 : delta > 0) && Math.abs(delta) >= 5) {
    return "bg-emerald-500/10 text-emerald-100"
  }

  if ((invert ? delta > 0 : delta < 0) && Math.abs(delta) >= 5) {
    return "bg-rose-500/10 text-rose-100"
  }

  return "bg-muted text-muted-foreground"
}

function ScenarioControl({
  label,
  description,
  min,
  max,
  step = 1,
  value,
  displayValue,
  onChange,
}: {
  label: string
  description: string
  min: number
  max: number
  step?: number
  value: number
  displayValue: string
  onChange: (value: number) => void
}) {
  return (
    <div className="space-y-3 rounded-[1rem] bg-muted/40 px-4 py-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-foreground">{label}</div>
          <div className="text-xs leading-5 text-muted-foreground">{description}</div>
        </div>
        <div className="rounded-full border ambient-line bg-card px-3 py-1 text-xs text-muted-foreground">
          {displayValue}
        </div>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(nextValue) =>
          onChange(Array.isArray(nextValue) ? (nextValue[0] ?? value) : nextValue)
        }
      />
    </div>
  )
}

export function ScenarioSimulator({
  profile,
  decisionInput,
  baseline,
}: ScenarioSimulatorProps) {
  const [scenario, setScenario] = useState(defaultScenario)

  const simulated = useMemo(
    () => simulateDecisionScenario(profile, decisionInput, scenario),
    [decisionInput, profile, scenario],
  )

  return (
    <section className="grid gap-5 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <div className="rounded-[1.5rem] border ambient-line bg-card/70 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
              Scenario lab
            </div>
            <h2 className="mt-2 text-2xl italic text-foreground md:text-3xl">Stress-test the decision</h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setScenario(defaultScenario)}
          >
            <RotateCcwIcon />
            Reset
          </Button>
        </div>

        <div className="mt-5 space-y-4">
          <ScenarioControl
            label="Income shock"
            description="What if your income changes before the decision fully settles?"
            min={-30}
            max={10}
            step={5}
            value={scenario.incomeShockPercent}
            displayValue={`${scenario.incomeShockPercent > 0 ? "+" : ""}${scenario.incomeShockPercent}%`}
            onChange={(incomeShockPercent) =>
              setScenario((current) => ({ ...current, incomeShockPercent }))
            }
          />
          <ScenarioControl
            label="Cost pressure"
            description="What if the move costs more than expected?"
            min={0}
            max={20}
            step={2}
            value={scenario.costPressureShift}
            displayValue={`+${scenario.costPressureShift}`}
            onChange={(costPressureShift) =>
              setScenario((current) => ({ ...current, costPressureShift }))
            }
          />
          <ScenarioControl
            label="Stress shift"
            description="What if your baseline stress changes during the transition?"
            min={-2}
            max={2}
            value={scenario.stressShift}
            displayValue={`${scenario.stressShift > 0 ? "+" : ""}${scenario.stressShift}`}
            onChange={(stressShift) => setScenario((current) => ({ ...current, stressShift }))}
          />
          <ScenarioControl
            label="Support shift"
            description="What if your backup support gets thinner or stronger?"
            min={-2}
            max={2}
            value={scenario.supportShift}
            displayValue={`${scenario.supportShift > 0 ? "+" : ""}${scenario.supportShift}`}
            onChange={(supportShift) => setScenario((current) => ({ ...current, supportShift }))}
          />
          <ScenarioControl
            label="Hidden time burden"
            description="What if the decision takes more hours each week than expected?"
            min={0}
            max={20}
            step={2}
            value={scenario.timeDemandShift}
            displayValue={`+${scenario.timeDemandShift}`}
            onChange={(timeDemandShift) =>
              setScenario((current) => ({ ...current, timeDemandShift }))
            }
          />
        </div>
      </div>

      <div className="rounded-[1.5rem] border ambient-line bg-card/70 p-5">
        <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
          Simulated outcome
        </div>
        <h3 className="mt-2 text-2xl italic text-foreground md:text-3xl">{simulated.netAssessment}</h3>
        <div className="mt-2 text-xs tracking-[0.16em] uppercase text-muted-foreground">
          Baseline: {baseline.netAssessment}
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
          {simulated.summary}
        </p>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {[
            ["Life stability", simulated.lifeStabilityScore, baseline.lifeStabilityScore, false],
            ["Adaptive capacity", simulated.adaptiveCapacityScore, baseline.adaptiveCapacityScore, false],
            ["Decision fragility", simulated.decisionFragilityScore, baseline.decisionFragilityScore, true],
            ["Weighted fit", simulated.decisionFitScore, baseline.decisionFitScore, false],
            ["Goal alignment", simulated.goalAlignmentScore, baseline.goalAlignmentScore, false],
          ].map(([label, value, baselineValue, invert]) => (
            <div key={String(label)} className="rounded-[1rem] bg-muted/40 px-4 py-4">
              <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
                {label}
              </div>
              <div className="mt-2 flex items-end gap-3">
                <div className="text-3xl italic text-foreground">{value}</div>
                <div
                  className={`rounded-full px-3 py-1 text-xs ${toneClass(
                    Number(value),
                    Number(baselineValue),
                    Boolean(invert),
                  )}`}
                >
                  {deltaLabel(Number(value), Number(baselineValue))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
              More fragile in this scenario
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
              {simulated.moreFragile.slice(0, 4).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">
              What would make it safer
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
              {simulated.saferConditions.slice(0, 4).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
