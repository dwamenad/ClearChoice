import Link from "next/link"

import type { NextBestAction } from "@/lib/clearchoice/next-action"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function NextBestActionBanner({ action }: { action: NextBestAction }) {
  const border =
    action.tone === "risk"
      ? "border-rose-500/25 bg-rose-500/6"
      : action.tone === "warn"
        ? "border-amber-500/25 bg-amber-500/6"
        : "border-primary/20 bg-primary/6"

  return (
    <section
      aria-labelledby="next-best-action-heading"
      className={cn("rounded-[1.5rem] border px-5 py-6 md:px-8 md:py-7", border)}
    >
      <p className="text-xs tracking-[0.22em] uppercase text-muted-foreground">Recommended next step</p>
      <h2 id="next-best-action-heading" className="mt-2 text-2xl italic text-foreground md:text-3xl">
        {action.title}
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
        {action.body}
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link
          href={action.primaryHref}
          className={cn(buttonVariants({ variant: "default", size: "default" }), "rounded-full text-center")}
        >
          {action.primaryLabel}
        </Link>
        {action.secondaryHref && action.secondaryLabel ? (
          <Link
            href={action.secondaryHref}
            className={cn(buttonVariants({ variant: "outline", size: "default" }), "rounded-full text-center")}
          >
            {action.secondaryLabel}
          </Link>
        ) : null}
      </div>
    </section>
  )
}
