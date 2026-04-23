import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MediaForm } from "@/components/admin/media-form"
import { updateMediaItem } from "../actions"
import type { MediaItem } from "@/lib/types"

type Params = Promise<{ id: string }>

export const metadata = { title: "Edit media — Admin" }

export default async function EditMediaItemPage({ params }: { params: Params }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from("media_items").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  const item = data as MediaItem
  const action = updateMediaItem.bind(null, id)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/media"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to media
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">{item.title ?? "Edit media"}</h1>
      </div>
      <MediaForm item={item} action={action} />
    </div>
  )
}
