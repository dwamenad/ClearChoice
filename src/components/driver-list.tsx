import type { ScoreDriver } from "@/lib/clearchoice/scoring"
import { cn } from "@/lib/utils"

export function DriverList({
  title,
  drivers,
  description,
}: {
  title: string
  drivers: ScoreDriver[]
  description?: string
}) {
  return (
    <div className="rounded-[1.5rem] border ambient-line bg-card/70 p-5">
      <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">{title}</div>
      {description ? (
        <p className="mt-2 text-xs leading-5 text-muted-foreground">{description}</p>
      ) : null}
      <ul className="mt-4 list-none space-y-3 p-0" aria-label={title}>
        {drivers.map((driver) => (
          <li key={`${driver.label}-${driver.reason}`} className="rounded-[1rem] bg-muted/50 px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <div className="text-sm text-foreground">{driver.label}</div>
              <div
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs",
                  driver.effect === "positive"
                    ? "bg-emerald-500/12 text-emerald-100"
                    : driver.effect === "negative"
                      ? "bg-rose-500/12 text-rose-100"
                      : "bg-amber-500/12 text-amber-100",
                )}
              >
                {driver.delta > 0 ? `+${driver.delta}` : driver.delta}
              </div>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{driver.reason}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
