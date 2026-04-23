"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { ImageUpload } from "@/components/admin/image-upload"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { toast } from "sonner"
import { isNextControlFlowError } from "@/lib/is-redirect-error"
import type { EventItem } from "@/lib/types"

const TYPE_OPTIONS = ["meetup", "workshop", "conference", "open-house", "talk", "other"]

function toLocalDateTime(iso?: string | null) {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function EventForm({
  event,
  action,
}: {
  event?: EventItem
  action: (fd: FormData) => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [isFeatured, setIsFeatured] = useState(event?.is_featured ?? false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (isFeatured) fd.set("is_featured", "on")
    else fd.delete("is_featured")
    start(async () => {
      try {
        await action(fd)
      } catch (err) {
        if (isNextControlFlowError(err)) throw err
        toast.error(err instanceof Error ? err.message : "Could not save")
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormCard>
        <FormSection title="Event">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title" required>
              <Input name="title" defaultValue={event?.title ?? ""} required />
            </Field>
            <Field label="Slug" hint="URL segment. Auto-generated if blank.">
              <Input name="slug" defaultValue={event?.slug ?? ""} />
            </Field>
            <Field label="Type">
              <select
                name="type"
                defaultValue={event?.type ?? "meetup"}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Location">
              <Input name="location" defaultValue={event?.location ?? ""} placeholder="City, Country · or Online" />
            </Field>
            <Field label="Starts at" required>
              <Input name="starts_at" type="datetime-local" defaultValue={toLocalDateTime(event?.starts_at)} required />
            </Field>
            <Field label="Ends at">
              <Input name="ends_at" type="datetime-local" defaultValue={toLocalDateTime(event?.ends_at)} />
            </Field>
            <Field label="External link (RSVP, registration)">
              <Input name="link_url" defaultValue={event?.link_url ?? ""} placeholder="https://…" />
            </Field>
            <div className="flex items-end gap-3">
              <Switch id="is_featured" checked={isFeatured} onCheckedChange={setIsFeatured} />
              <Label htmlFor="is_featured" className="cursor-pointer">
                Featured event
              </Label>
            </div>
          </div>
          <Field label="Description" hint="Markdown supported.">
            <Textarea
              name="description"
              rows={6}
              defaultValue={event?.description ?? ""}
              className="font-mono text-sm"
            />
          </Field>
        </FormSection>

        <FormSection title="Cover image">
          <ImageUpload name="cover_url" value={event?.cover_url} folder="events" />
        </FormSection>
      </FormCard>

      <div className="flex items-center justify-end gap-3">
        <Button asChild variant="ghost">
          <Link href="/admin/events">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
          {pending ? "Saving" : event ? "Save changes" : "Create event"}
        </Button>
      </div>
    </form>
  )
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="ml-0.5 text-accent">*</span>}
      </label>
      {hint && <p className="-mt-1 text-xs text-muted-foreground">{hint}</p>}
      {children}
    </div>
  )
}
