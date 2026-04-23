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
import type { NewsPost } from "@/lib/types"
import { NEWS_CATEGORIES } from "@/lib/news-categories"

function toLocalDateTime(iso?: string | null) {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function NewsForm({
  post,
  action,
}: {
  post?: NewsPost
  action: (fd: FormData) => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [isPublished, setIsPublished] = useState(post?.is_published ?? true)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (isPublished) fd.set("is_published", "on")
    else fd.delete("is_published")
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
        <FormSection title="Post">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title" required>
              <Input name="title" defaultValue={post?.title ?? ""} required />
            </Field>
            <Field label="Slug" hint="URL segment. Auto-generated if blank.">
              <Input name="slug" defaultValue={post?.slug ?? ""} />
            </Field>
            <Field label="Category" required>
              <select
                name="category"
                defaultValue={post?.category ?? "announcement"}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {NEWS_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Published at">
              <Input
                name="published_at"
                type="datetime-local"
                defaultValue={toLocalDateTime(post?.published_at)}
              />
            </Field>
            <div className="flex items-end gap-3">
              <Switch id="is_published" checked={isPublished} onCheckedChange={setIsPublished} />
              <Label htmlFor="is_published" className="cursor-pointer">
                Published
              </Label>
            </div>
          </div>
          <Field label="Excerpt" hint="A short summary for the list page.">
            <Textarea name="excerpt" rows={2} defaultValue={post?.excerpt ?? ""} />
          </Field>
          <Field label="Content" hint="Markdown supported.">
            <Textarea
              name="content"
              rows={14}
              defaultValue={post?.content ?? ""}
              className="font-mono text-sm"
            />
          </Field>
          <Field label="Tags" hint="Comma separated.">
            <Input name="tags" defaultValue={(post?.tags ?? []).join(", ")} />
          </Field>
        </FormSection>

        <FormSection title="Cover image">
          <ImageUpload name="cover_url" value={post?.cover_url} folder="news" />
        </FormSection>
      </FormCard>

      <div className="flex items-center justify-end gap-3">
        <Button asChild variant="ghost">
          <Link href="/admin/news">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
          {pending ? "Saving" : post ? "Save changes" : "Create post"}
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
