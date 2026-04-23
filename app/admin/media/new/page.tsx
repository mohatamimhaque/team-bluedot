import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { MediaForm } from "@/components/admin/media-form"
import { createMediaItem } from "../actions"

export const metadata = { title: "New media — Admin" }

export default function NewMediaItemPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/media"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to media
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">Add media</h1>
      </div>
      <MediaForm action={createMediaItem} />
    </div>
  )
}
