"use client"

import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { SearchIcon } from "lucide-react"

import { appNavItems } from "@/lib/navigation"
import { cn } from "@/lib/utils"

const EXTRA_LINKS = [
  { href: "/reviews/weekly", label: "Weekly review", keywords: "cadence rhythm" },
  { href: "/profile/edit", label: "Edit life model", keywords: "onboarding domains" },
  { href: "/compare", label: "Compare", keywords: "diff" },
  { href: "/priorities", label: "Priorities", keywords: "goals" },
] as const

type PaletteItem = {
  id: string
  label: string
  sublabel?: string
  href: string
  group: string
  keywords?: string
}

type RecentsPayload = {
  decisions: { id: string; title: string }[]
  updates: { id: string; title: string }[]
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true
  if (target.isContentEditable) return true
  return Boolean(target.closest("[role='textbox']"))
}

export function CommandPalette() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [recents, setRecents] = useState<RecentsPayload>({ decisions: [], updates: [] })
  const [loaded, setLoaded] = useState(false)
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const staticItems: PaletteItem[] = useMemo(() => {
    const nav = appNavItems.map((item) => ({
      id: `nav-${item.href}`,
      label: item.label,
      href: item.href,
      group: "Go to",
      keywords: item.href.replace(/\//g, " "),
    }))
    const extra = EXTRA_LINKS.map((item) => ({
      id: `extra-${item.href}`,
      label: item.label,
      href: item.href,
      group: "Go to",
      keywords: item.keywords,
    }))
    return [...nav, ...extra]
  }, [])

  const buildRecentItems = useCallback(
    (data: RecentsPayload): PaletteItem[] => {
      const out: PaletteItem[] = []
      for (const d of data.decisions) {
        out.push({
          id: `decision-${d.id}`,
          label: d.title,
          sublabel: "Open decision",
          href: `/decisions/${d.id}`,
          group: "Recent decisions",
        })
      }
      for (const u of data.updates) {
        out.push({
          id: `update-${u.id}`,
          label: u.title,
          sublabel: "Open update",
          href: `/updates/${u.id}`,
          group: "Recent updates",
        })
      }
      return out
    },
    [],
  )

  const allItems = useMemo(() => {
    const recent = buildRecentItems(recents)
    return [...staticItems, ...recent]
  }, [staticItems, recents, buildRecentItems])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allItems
    return allItems.filter((item) => {
      const hay = `${item.label} ${item.sublabel ?? ""} ${item.keywords ?? ""} ${item.group}`.toLowerCase()
      return hay.includes(q)
    })
  }, [allItems, query])

  const maxIx = Math.max(0, filtered.length - 1)
  const highlightIndex = Math.min(selected, maxIx)

  useEffect(() => {
    const row = listRef.current?.querySelector<HTMLElement>(`[data-palette-index="${highlightIndex}"]`)
    row?.scrollIntoView({ block: "nearest" })
  }, [highlightIndex, filtered.length])

  const loadRecents = useCallback(async () => {
    if (loaded) return
    try {
      const res = await fetch("/api/command-palette", { credentials: "same-origin" })
      if (!res.ok) return
      const data = (await res.json()) as RecentsPayload
      setRecents({
        decisions: Array.isArray(data.decisions) ? data.decisions : [],
        updates: Array.isArray(data.updates) ? data.updates : [],
      })
      setLoaded(true)
    } catch {
      /* ignore */
    }
  }, [loaded])

  const closePalette = useCallback(() => {
    setOpen(false)
    setQuery("")
  }, [])

  const openPalette = useCallback(() => {
    setOpen(true)
    setQuery("")
    setSelected(0)
    void loadRecents()
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [loadRecents])

  const go = useCallback(
    (href: string) => {
      closePalette()
      router.push(href)
    },
    [router, closePalette],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toLowerCase().includes("mac")
      const paletteKey =
        (isMac && e.metaKey && e.key.toLowerCase() === "k") ||
        (!isMac && e.ctrlKey && e.key.toLowerCase() === "k")
      if (paletteKey) {
        if (isEditableTarget(e.target) && !open) return
        e.preventDefault()
        if (open) {
          closePalette()
        } else {
          openPalette()
        }
        return
      }
      if (!open) return
      if (e.key === "Escape") {
        e.preventDefault()
        closePalette()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, closePalette, openPalette])

  useEffect(() => {
    const openExt = () => {
      openPalette()
    }
    window.addEventListener("clearchoice:open-palette", openExt)
    return () => window.removeEventListener("clearchoice:open-palette", openExt)
  }, [openPalette])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelected((i) => Math.min(i + 1, maxIx))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelected((i) => Math.max(i - 1, 0))
      } else if (e.key === "Enter" && filtered[highlightIndex]) {
        e.preventDefault()
        go(filtered[highlightIndex].href)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, filtered, highlightIndex, maxIx, go])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center bg-background/80 px-3 pt-[12vh] backdrop-blur-md md:pt-[15vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closePalette()
      }}
    >
      <div
        className="flex max-h-[min(70vh,540px)] w-full max-w-lg flex-col overflow-hidden rounded-[1.25rem] border ambient-line bg-card shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelected(0)
            }}
            placeholder="Jump or search…"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <kbd className="hidden rounded-md border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
            esc
          </kbd>
        </div>
        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">No matches.</p>
          ) : (
            (() => {
              let idx = -1
              const groups = new Map<string, PaletteItem[]>()
              for (const item of filtered) {
                const list = groups.get(item.group) ?? []
                list.push(item)
                groups.set(item.group, list)
              }
              const nodes: ReactNode[] = []
              for (const [group, items] of groups) {
                nodes.push(
                  <div key={group} className="mb-2">
                    <div className="px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                      {group}
                    </div>
                    <ul className="space-y-0.5" role="listbox">
                      {items.map((item) => {
                        idx += 1
                        const active = idx === highlightIndex
                        return (
                          <li key={item.id} role="option" aria-selected={active}>
                            <button
                              type="button"
                              data-palette-index={idx}
                              className={cn(
                                "flex w-full flex-col gap-0.5 rounded-xl px-3 py-2.5 text-left text-sm transition",
                                active ? "bg-primary/14 text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                              )}
                              onMouseEnter={() => setSelected(idx)}
                              onClick={() => go(item.href)}
                            >
                              <span className="text-foreground">{item.label}</span>
                              {item.sublabel ? (
                                <span className="text-xs text-muted-foreground">{item.sublabel}</span>
                              ) : null}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>,
                )
              }
              return nodes
            })()
          )}
        </div>
        <div className="border-t border-border px-3 py-2 text-[10px] text-muted-foreground">
          <span className="font-mono">↑↓</span> select · <span className="font-mono">↵</span> open ·{" "}
          <span className="font-mono">⌘K</span> / <span className="font-mono">Ctrl K</span> toggle
        </div>
      </div>
    </div>
  )
}

/** Header trigger — only render when authenticated. */
export function CommandPaletteTrigger() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("clearchoice:open-palette"))}
      className="hidden items-center gap-2 rounded-full border ambient-line bg-card/70 px-3 py-1.5 text-xs text-muted-foreground transition hover:bg-muted/50 hover:text-foreground md:inline-flex"
      aria-label="Open command palette"
    >
      <SearchIcon className="size-3.5" aria-hidden />
      <span>Jump…</span>
      <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">⌘K · Ctrl K</span>
    </button>
  )
}
