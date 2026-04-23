import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { NewsForm } from "@/components/admin/news-form"
import { createNewsPost } from "../actions"

export const metadata = { title: "New post — Admin" }

export default function NewNewsPostPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/news"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to news
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">New post</h1>
      </div>
      <NewsForm action={createNewsPost} />
    </div>
  )
}
