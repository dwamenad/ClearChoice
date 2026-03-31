"use client"

import { DownloadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { usePwaInstall } from "@/hooks/use-pwa-install"
import { cn } from "@/lib/utils"

type PwaInstallButtonProps = {
  className?: string
}

export function PwaInstallButton({ className }: PwaInstallButtonProps) {
  const { installable, standalone, promptInstall } = usePwaInstall()

  if (standalone || !installable) {
    return null
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn("rounded-full px-3", className)}
      onClick={() => {
        void promptInstall()
      }}
    >
      <DownloadIcon />
      <span className="hidden sm:inline">Install</span>
    </Button>
  )
}
