"use client"

import { useOptimistic, useTransition } from "react"
import { cn } from "@/lib/utils"
import { setFeatureFlag } from "@/app/admin/settings/actions"

type Props = {
  scope: "feature" | "page"
  flagKey: string
  enabled: boolean
  label: string
  description?: string
  size?: "sm" | "md"
  className?: string
}

export function FeatureToggle({
  scope,
  flagKey,
  enabled,
  label,
  description,
  size = "md",
  className,
}: Props) {
  const [optimistic, setOptimistic] = useOptimistic(enabled)
  const [pending, start] = useTransition()
  const id = `flag-${scope}-${flagKey}`

  function onChange(next: boolean) {
    start(async () => {
      setOptimistic(next)
      const fd = new FormData()
      fd.set("scope", scope)
      fd.set("key", flagKey)
      fd.set("enabled", next ? "1" : "0")
      await setFeatureFlag(fd)
    })
  }

  const trackBase = size === "sm" ? "h-5 w-9" : "h-6 w-11"
  const thumbBase = size === "sm" ? "h-4 w-4" : "h-5 w-5"
  const thumbTranslate = size === "sm" ? "peer-checked:translate-x-4" : "peer-checked:translate-x-5"

  return (
    <label
      htmlFor={id}
      className={cn(
        "group flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border/60 bg-secondary/30 p-4 transition-colors hover:border-accent/50",
        pending && "opacity-80",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-medium">
          <span className="truncate">{label}</span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[10px] uppercase tracking-wider",
              optimistic
                ? "bg-accent/15 text-accent"
                : "bg-muted text-muted-foreground",
            )}
          >
            {optimistic ? "On" : "Off"}
          </span>
        </p>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      <input
        id={id}
        type="checkbox"
        className="peer sr-only"
        checked={optimistic}
        disabled={pending}
        onChange={(e) => onChange(e.currentTarget.checked)}
      />
      <span
        className={cn(
          "relative inline-block shrink-0 rounded-full bg-secondary transition-colors peer-checked:bg-accent",
          trackBase,
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 rounded-full bg-background shadow transition-transform",
            thumbBase,
            thumbTranslate,
            optimistic && (size === "sm" ? "translate-x-4" : "translate-x-5"),
          )}
        />
      </span>
    </label>
  )
}
