"use client"

import { useTransition, useState } from "react"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { isNextControlFlowError } from "@/lib/is-redirect-error"
import type { NewsLink } from "@/lib/types"

export function NewsLinkForm({
  link,
  action,
}: {
  link?: NewsLink
  action: (fd: FormData) => Promise<void>
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [isVisible, setIsVisible] = useState(link?.is_visible ?? true)
  const [error, setError] = useState<string | null>(null)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)
    if (isVisible) fd.set("is_visible", "on")
    else fd.delete("is_visible")
    start(async () => {
      try {
        await action(fd)
      } catch (err) {
        if (isNextControlFlowError(err)) throw err
        setError(err instanceof Error ? err.message : "Something went wrong")
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormCard title={link ? "Edit link" : "Add news link"} description="A curated external article, press mention, or media feature.">
        <FormSection title="Link">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" defaultValue={link?.title ?? ""} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              name="url"
              type="url"
              placeholder="https://example.com/article"
              defaultValue={link?.url ?? ""}
              required
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="source">Source</Label>
              <Input
                id="source"
                name="source"
                placeholder="e.g. The Daily Star"
                defaultValue={link?.source ?? ""}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="published_on">Published on</Label>
              <Input
                id="published_on"
                name="published_on"
                type="date"
                defaultValue={link?.published_on ?? ""}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              name="description"
              rows={3}
              defaultValue={link?.description ?? ""}
              placeholder="One-line summary shown under the title."
            />
          </div>
        </FormSection>

        <FormSection title="Display">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border/60 bg-secondary/40 p-4">
            <div>
              <p className="text-sm font-medium">Visible on the public site</p>
              <p className="text-xs text-muted-foreground">
                When off, the link is kept as a draft and hidden from /news.
              </p>
            </div>
            <Switch checked={isVisible} onCheckedChange={setIsVisible} />
          </div>
          <div className="grid gap-4 md:grid-cols-[160px_1fr]">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sort_order">Sort order</Label>
              <Input
                id="sort_order"
                name="sort_order"
                type="number"
                defaultValue={link?.sort_order ?? 0}
              />
            </div>
            <p className="self-end text-xs text-muted-foreground">
              Lower numbers appear first. Ties break by most recent published date.
            </p>
          </div>
        </FormSection>
      </FormCard>

      {error && (
        <p className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()} className="bg-transparent">
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : link ? "Save changes" : "Add link"}
        </Button>
      </div>
    </form>
  )
}
