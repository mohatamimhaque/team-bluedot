"use client"

import { useMemo, useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { FIELD_DEFS } from "@/lib/permissions"

export function PermissionsEditor({ initial }: { initial: string[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set(initial))
  const groups = useMemo(() => {
    const g: Record<string, typeof FIELD_DEFS> = { Profile: [], About: [], Links: [] }
    for (const f of FIELD_DEFS) g[f.group].push(f)
    return g
  }, [])

  function toggle(k: string, v: boolean) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (v) next.add(k)
      else next.delete(k)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-6">
      {(Object.keys(groups) as Array<keyof typeof groups>).map((g) => (
        <div key={g}>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">{g}</h3>
          <div className="grid gap-2 md:grid-cols-2">
            {groups[g].map((f) => {
              const on = selected.has(f.key)
              return (
                <label
                  key={f.key}
                  className="flex cursor-pointer items-start gap-2.5 rounded-md border border-border/60 bg-background p-2.5 hover:bg-secondary/40"
                >
                  <Checkbox
                    checked={on}
                    onCheckedChange={(v) => toggle(f.key, v === true)}
                    name="field"
                    value={f.key}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{f.label}</div>
                    {f.hint && <div className="text-xs text-muted-foreground">{f.hint}</div>}
                  </div>
                </label>
              )
            })}
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">
        Members can only edit the fields checked above. Core identity fields (name, slug, role, public visibility) stay
        admin-only.
      </p>
      <div aria-hidden className="hidden">
        {/* Keep at least one `field` in the payload so the form always submits, even when nothing is ticked. */}
        <input type="hidden" name="_keepalive" value="1" />
      </div>
      <LabelsForA11y />
    </div>
  )
}

function LabelsForA11y() {
  // SR-only legend to help screen readers announce this group.
  return (
    <Label className="sr-only" htmlFor="field">
      Editable fields
    </Label>
  )
}
