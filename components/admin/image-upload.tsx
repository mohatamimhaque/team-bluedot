"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Upload, Loader2, X, LinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export function ImageUpload({
  name,
  value,
  onChange,
  folder = "uploads",
  label = "Image",
  hint,
  aspect = "aspect-[16/9]",
}: {
  name: string
  value: string | null | undefined
  onChange?: (url: string | null) => void
  folder?: string
  label?: string
  hint?: string
  aspect?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState<string | null>(value ?? null)
  const [pending, setPending] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [urlDraft, setUrlDraft] = useState("")

  function update(next: string | null) {
    setUrl(next)
    onChange?.(next)
  }

  async function uploadFile(file: File) {
    setPending(true)
    try {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("folder", folder)
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error ?? "Upload failed")
      update(json.url)
      toast.success("Image uploaded")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium">{label}</label>
      {hint && <p className="-mt-1 text-xs text-muted-foreground">{hint}</p>}
      <input type="hidden" name={name} value={url ?? ""} />

      <div className={cn("relative flex items-center justify-center overflow-hidden rounded-lg border border-dashed border-border/70 bg-secondary/40", aspect)}>
        {url ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url || "/placeholder.svg"} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => update(null)}
              className="absolute right-2 top-2 rounded-full bg-background/90 p-1.5 text-foreground/80 shadow-sm hover:bg-background"
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-muted-foreground">
            <Upload className="h-6 w-6" />
            <p>Drop or choose an image</p>
          </div>
        )}
        {pending && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="bg-transparent"
          onClick={() => inputRef.current?.click()}
          disabled={pending}
        >
          <Upload className="mr-1 h-4 w-4" /> Choose file
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowUrlInput((v) => !v)}
        >
          <LinkIcon className="mr-1 h-4 w-4" /> Paste URL
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) uploadFile(f)
            e.target.value = ""
          }}
        />
      </div>

      {showUrlInput && (
        <div className="flex gap-2">
          <Input
            placeholder="https://…"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="bg-transparent"
            onClick={() => {
              if (urlDraft) {
                update(urlDraft)
                setUrlDraft("")
                setShowUrlInput(false)
              }
            }}
          >
            Use
          </Button>
        </div>
      )}
    </div>
  )
}
