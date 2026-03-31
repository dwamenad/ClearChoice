import { cn } from "@/lib/utils"

export function MetricPanel({
  label,
  value,
  description,
  tone = "default",
}: {
  label: string
  value: number
  description: string
  tone?: "default" | "good" | "warn" | "risk"
}) {
  const toneClass =
    tone === "good"
      ? "bg-emerald-500/10 text-emerald-100"
      : tone === "warn"
        ? "bg-amber-500/10 text-amber-100"
        : tone === "risk"
          ? "bg-rose-500/10 text-rose-100"
          : "bg-primary/10 text-primary"

  return (
    <div className="rounded-[1.5rem] border ambient-line bg-card/80 p-5">
      <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">{label}</div>
      <div className="mt-3 flex items-end gap-3">
        <div className="font-heading text-4xl italic text-foreground md:text-5xl">{value}</div>
        <div className={cn("rounded-full px-3 py-1 text-xs", toneClass)}>
          {value >= 70 ? "Strong" : value >= 50 ? "Mixed" : "Stressed"}
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  )
}
