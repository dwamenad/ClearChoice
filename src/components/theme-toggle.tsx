"use client"

import { SunMediumIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Theme = "light" | "dark"

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(theme)
  root.style.colorScheme = theme
  localStorage.setItem("clearchoice-theme", theme)
  document.cookie = `clearchoice-theme=${theme}; path=/; max-age=31536000; samesite=lax`
  window.dispatchEvent(new Event("clearchoice-theme-change"))
}

export function ThemeToggle({ className }: { className?: string }) {
  const toggleTheme = () => {
    const root = document.documentElement
    const currentTheme: Theme = root.classList.contains("light") ? "light" : "dark"
    const nextTheme: Theme = currentTheme === "dark" ? "light" : "dark"
    applyTheme(nextTheme)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("rounded-full border ambient-line bg-card/60", className)}
      onClick={toggleTheme}
      aria-label="Toggle theme"
      title="Toggle theme"
    >
      <SunMediumIcon className="size-4" />
    </Button>
  )
}
