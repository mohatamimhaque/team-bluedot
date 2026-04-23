"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ImageUpload } from "@/components/admin/image-upload"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { toast } from "sonner"
import { isNextControlFlowError } from "@/lib/is-redirect-error"
import type { MediaItem } from "@/lib/types"

export function MediaForm({
  item,
  action,
}: {
  item?: MediaItem
  action: (fd: FormData) => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [mediaType, setMediaType] = useState<"image" | "video">(
    (item?.media_type as "image" | "video") ?? "image",
  )

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.set("media_type", mediaType)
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
        <FormSection title="Type">
          <div className="flex flex-wrap items-center gap-2">
            {(["image", "video"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setMediaType(t)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  mediaType === t
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background hover:bg-secondary"
                }`}
              >
                {t === "image" ? "Image" : "Video"}
              </button>
            ))}
          </div>
        </FormSection>

        <FormSection
          title={mediaType === "video" ? "Video" : "Image"}
          description={
            mediaType === "video"
              ? "Paste a YouTube, Facebook, or direct video URL. Optionally upload a thumbnail."
              : "JPEG, PNG, or WebP up to 10MB."
          }
        >
          {mediaType === "video" && (
            <Field label="Video URL" hint="YouTube, Facebook, or .mp4">
              <Input
                name="video_url"
                defaultValue={item?.video_url ?? ""}
                placeholder="https://www.youtube.com/watch?v=…"
                required
              />
            </Field>
          )}
          <Field label={mediaType === "video" ? "Thumbnail (optional)" : "Image"}>
            <ImageUpload
              name="image_url"
              value={item?.image_url}
              folder="media"
              aspect="aspect-[4/3] max-w-lg"
            />
          </Field>
        </FormSection>

        <FormSection title="Details">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title">
              <Input name="title" defaultValue={item?.title ?? ""} />
            </Field>
            <Field label="Category" hint="e.g. hackathon, field, workshop">
              <Input name="category" defaultValue={item?.category ?? "general"} />
            </Field>
            <Field label="Taken on">
              <Input name="taken_at" type="date" defaultValue={item?.taken_at ?? ""} />
            </Field>
            <Field label="Sort order">
              <Input name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} />
            </Field>
          </div>
          <Field label="Caption">
            <Textarea name="caption" rows={3} defaultValue={item?.caption ?? ""} />
          </Field>
        </FormSection>
      </FormCard>

      <div className="flex items-center justify-end gap-3">
        <Button asChild variant="ghost">
          <Link href="/admin/media">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
          {pending ? "Saving" : item ? "Save changes" : "Add media"}
        </Button>
      </div>
    </form>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium">{label}</label>
      {hint && <p className="-mt-1 text-xs text-muted-foreground">{hint}</p>}
      {children}
    </div>
  )
}
