"use client"

import { useEffect } from "react"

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

export function PwaBoot() {
  useEffect(() => {
    if (typeof window === "undefined") {
      return
    }

    document.documentElement.dataset.displayMode = isStandaloneMode() ? "standalone" : "browser"

    if (!("serviceWorker" in navigator)) {
      return
    }

    void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Registration failure should not break the app shell.
    })
  }, [])

  return null
}
