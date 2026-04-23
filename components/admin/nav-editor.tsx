"use client"

import { useState } from "react"
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import type { NavItem } from "@/lib/types"

type Row = NavItem & { _id: string }

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

export function NavEditor({ initial }: { initial: NavItem[] }) {
  const [rows, setRows] = useState<Row[]>(
    (initial ?? []).map((i) => ({
      label: i.label,
      href: i.href,
      visible: i.visible !== false,
      sort_order: i.sort_order ?? 0,
      _id: uid(),
    })),
  )

  function update(id: string, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r._id === id ? { ...r, ...patch } : r)))
  }
  function remove(id: string) {
    setRows((rs) => rs.filter((r) => r._id !== id))
  }
  function move(id: string, dir: -1 | 1) {
    setRows((rs) => {
      const idx = rs.findIndex((r) => r._id === id)
      if (idx < 0) return rs
      const nextIdx = idx + dir
      if (nextIdx < 0 || nextIdx >= rs.length) return rs
      const next = [...rs]
      ;[next[idx], next[nextIdx]] = [next[nextIdx], next[idx]]
      return next
    })
  }
  function add() {
    setRows((rs) => [
      ...rs,
      { _id: uid(), label: "New link", href: "/", visible: true, sort_order: rs.length + 1 },
    ])
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="hidden grid-cols-[1fr_1.4fr_90px_90px] gap-3 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground md:grid">
        <span>Label</span>
        <span>Href</span>
        <span>Visible</span>
        <span className="text-right">Actions</span>
      </div>

      <ul className="flex flex-col gap-2">
        {rows.map((r, i) => (
          <li
            key={r._id}
            className="grid grid-cols-1 items-center gap-3 rounded-lg border border-border/70 bg-card p-3 md:grid-cols-[1fr_1.4fr_90px_90px]"
          >
            {/* Persist order as current index + 1 */}
            <input type="hidden" name="nav_label" value={r.label} />
            <input type="hidden" name="nav_href" value={r.href} />
            <input type="hidden" name="nav_visible" value={r.visible ? "1" : "0"} />
            <input type="hidden" name="nav_sort_order" value={String(i + 1)} />

            <Input
              value={r.label}
              onChange={(e) => update(r._id, { label: e.target.value })}
              placeholder="Label"
            />
            <Input
              value={r.href}
              onChange={(e) => update(r._id, { href: e.target.value })}
              placeholder="/path"
            />
            <div className="flex items-center gap-2">
              <Switch
                checked={r.visible}
                onCheckedChange={(v) => update(r._id, { visible: !!v })}
                aria-label={`${r.label} visible`}
              />
              <span className="text-xs text-muted-foreground">{r.visible ? "Shown" : "Hidden"}</span>
            </div>
            <div className="flex items-center justify-end gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Move up"
                onClick={() => move(r._id, -1)}
                disabled={i === 0}
              >
                <ArrowUp className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Move down"
                onClick={() => move(r._id, +1)}
                disabled={i === rows.length - 1}
              >
                <ArrowDown className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove"
                onClick={() => remove(r._id)}
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <div>
        <Button type="button" variant="outline" size="sm" className="bg-transparent" onClick={add}>
          <Plus className="mr-1 size-4" /> Add link
        </Button>
      </div>
    </div>
  )
}
