"use client"

import { useTransition, useState } from "react"
import { Switch } from "@/components/ui/switch"

export function RowVisibilityToggle({
  id,
  initial,
  action,
  srLabel = "Toggle visibility",
}: {
  id: string
  initial: boolean
  action: (id: string, isVisible: boolean) => Promise<void>
  srLabel?: string
}) {
  const [checked, setChecked] = useState(initial)
  const [pending, start] = useTransition()

  function onChange(next: boolean) {
    setChecked(next) // optimistic
    start(async () => {
      try {
        await action(id, next)
      } catch {
        setChecked(!next) // revert on failure
      }
    })
  }

  return (
    <span className="inline-flex items-center gap-2">
      <Switch
        checked={checked}
        onCheckedChange={onChange}
        disabled={pending}
        aria-label={srLabel}
      />
      <span className="text-xs text-muted-foreground">{checked ? "Visible" : "Hidden"}</span>
    </span>
  )
}
