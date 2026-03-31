"use client"

import { useCallback, useEffect, useState } from "react"

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>
}

declare global {
  interface Window {
    __ccDeferredInstallPrompt?: BeforeInstallPromptEvent
  }
}

function isStandaloneMode() {
  if (typeof window === "undefined") {
    return false
  }

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    (typeof navigator !== "undefined" &&
      "standalone" in navigator &&
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  )
}

function isIosDevice() {
  if (typeof navigator === "undefined") {
    return false
  }

  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

export function usePwaInstall() {
  const [standalone, setStandalone] = useState(() =>
    typeof window === "undefined" ? false : isStandaloneMode(),
  )
  const [iosHint, setIosHint] = useState(() =>
    typeof window === "undefined" ? false : isIosDevice() && !isStandaloneMode(),
  )
  const [installable, setInstallable] = useState(() =>
    typeof window === "undefined"
      ? false
      : Boolean(window.__ccDeferredInstallPrompt) && !isStandaloneMode(),
  )

  useEffect(() => {
    if (typeof window === "undefined") {
      return
    }

    const standaloneQuery = window.matchMedia("(display-mode: standalone)")
    const fullscreenQuery = window.matchMedia("(display-mode: fullscreen)")

    const syncStateFromEnvironment = () => {
      const nextStandalone = isStandaloneMode()
      setStandalone(nextStandalone)
      setIosHint(isIosDevice() && !nextStandalone)
      setInstallable(Boolean(window.__ccDeferredInstallPrompt) && !nextStandalone)
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      const promptEvent = event as BeforeInstallPromptEvent
      promptEvent.preventDefault()
      window.__ccDeferredInstallPrompt = promptEvent
      syncStateFromEnvironment()
    }

    const handleInstalled = () => {
      window.__ccDeferredInstallPrompt = undefined
      syncStateFromEnvironment()
    }

    const handleDisplayModeChange = () => {
      syncStateFromEnvironment()
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    window.addEventListener("appinstalled", handleInstalled)
    standaloneQuery.addEventListener("change", handleDisplayModeChange)
    fullscreenQuery.addEventListener("change", handleDisplayModeChange)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
      window.removeEventListener("appinstalled", handleInstalled)
      standaloneQuery.removeEventListener("change", handleDisplayModeChange)
      fullscreenQuery.removeEventListener("change", handleDisplayModeChange)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (typeof window === "undefined") {
      return null
    }

    const promptEvent = window.__ccDeferredInstallPrompt
    if (!promptEvent) {
      return null
    }

    await promptEvent.prompt()
    const result = await promptEvent.userChoice
    window.__ccDeferredInstallPrompt = undefined
    setInstallable(false)

    if (result.outcome === "accepted") {
      setStandalone(true)
      setIosHint(false)
    }

    return result.outcome
  }, [])

  return {
    installable,
    standalone,
    iosHint,
    promptInstall,
  }
}
