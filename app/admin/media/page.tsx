import Link from "next/link"
import Image from "next/image"
import { Plus, Pencil, Play } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { AdminDeleteButton } from "@/components/admin/admin-delete-button"
import { deleteMediaItem } from "./actions"

export const metadata = { title: "Media — Admin" }

export default async function AdminMediaListPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("media_items")
    .select("id, title, caption, image_url, category, media_type, video_url, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })

  const items = data ?? []

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Content</p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">Media</h1>
          <p className="mt-2 text-sm text-muted-foreground">Photos and videos from events, field work, and studio life.</p>
        </div>
        <Button asChild>
          <Link href="/admin/media/new">
            <Plus className="mr-1 h-4 w-4" /> New item
          </Link>
        </Button>
      </header>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 p-10 text-center text-sm text-muted-foreground">
          Nothing uploaded yet.
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((m) => {
            const isVideo = m.media_type === "video"
            return (
              <li key={m.id} className="group overflow-hidden rounded-xl border border-border/70 bg-card">
                <div className="relative aspect-square w-full overflow-hidden bg-secondary">
                  {m.image_url ? (
                    <Image
                      src={m.image_url || "/placeholder.svg"}
                      alt={m.title || "Media"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  ) : null}
                  {isVideo && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-[2px]">
                      <div className="rounded-full bg-accent/90 p-3 text-accent-foreground">
                        <Play className="h-5 w-5 fill-current" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{m.title || "Untitled"}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {isVideo ? "Video" : "Image"}
                      {m.category ? ` · ${m.category}` : ""}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button asChild variant="outline" size="sm" className="bg-transparent">
                      <Link href={`/admin/media/${m.id}`}>
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="sr-only">Edit</span>
                      </Link>
                    </Button>
                    <AdminDeleteButton id={m.id} label="this item" action={deleteMediaItem} />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
