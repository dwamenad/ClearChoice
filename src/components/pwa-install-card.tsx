"use client"

import { CheckCircle2Icon, DownloadIcon, Share2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { usePwaInstall } from "@/hooks/use-pwa-install"

export function PwaInstallCard() {
  const { installable, standalone, iosHint, promptInstall } = usePwaInstall()

  if (!installable && !standalone && !iosHint) {
    return null
  }

  return (
    <Card className="border-none bg-card/70">
      <CardHeader>
        <CardTitle className="text-2xl italic text-foreground md:text-3xl">
          Mobile app
        </CardTitle>
        <CardDescription>
          Install ClearChoice for a cleaner full-screen mobile workspace.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
        {standalone ? (
          <div className="flex items-start gap-3 rounded-[1rem] bg-emerald-500/8 px-4 py-4 text-emerald-100">
            <CheckCircle2Icon className="mt-1 size-4 shrink-0" />
            <div>ClearChoice is already installed on this device.</div>
          </div>
        ) : null}

        {installable ? (
          <div className="space-y-3">
            <p>The app is installable on this device now.</p>
            <Button
              type="button"
              className="w-full rounded-full sm:w-auto"
              onClick={() => {
                void promptInstall()
              }}
            >
              <DownloadIcon />
              Install ClearChoice
            </Button>
          </div>
        ) : null}

        {iosHint ? (
          <div className="flex items-start gap-3 rounded-[1rem] bg-muted/50 px-4 py-4">
            <Share2Icon className="mt-1 size-4 shrink-0 text-primary" />
            <div>
              On iPhone or iPad, use <span className="text-foreground">Share</span> then{" "}
              <span className="text-foreground">Add to Home Screen</span>.
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
