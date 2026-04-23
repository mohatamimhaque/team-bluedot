"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

type Item = { title?: string; detail?: string; year?: string }

export function AchievementsEditor({ initial }: { initial: Item[] }) {
  const [rows, setRows] = useState<Item[]>(initial.length > 0 ? initial : [{ title: "", detail: "", year: "" }])

  function update(i: number, key: keyof Item, value: string) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)))
  }

  function add() {
    setRows((prev) => [...prev, { title: "", detail: "", year: "" }])
  }

  function remove(i: number) {
    setRows((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : [{ title: "", detail: "", year: "" }]))
  }

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row, i) => (
        <div
          key={i}
          className="grid gap-3 rounded-lg border border-border/60 bg-background/60 p-3 md:grid-cols-[1fr_1fr_120px_auto]"
        >
          <div className="flex flex-col gap-1">
            <Label className="text-xs text-muted-foreground">Title</Label>
            <Input
              name="item_title"
              value={row.title ?? ""}
              onChange={(e) => update(i, "title", e.target.value)}
              placeholder="NASA Space Apps Challenge"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs text-muted-foreground">Detail</Label>
            <Input
              name="item_detail"
              value={row.detail ?? ""}
              onChange={(e) => update(i, "detail", e.target.value)}
              placeholder="Global Nominee"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs text-muted-foreground">Year</Label>
            <Input
              name="item_year"
              value={row.year ?? ""}
              onChange={(e) => update(i, "year", e.target.value)}
              placeholder="2025"
            />
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(i)}
              aria-label="Remove achievement"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={add} className="self-start">
        <Plus className="mr-1 h-4 w-4" />
        Add achievement
      </Button>
    </div>
  )
}
