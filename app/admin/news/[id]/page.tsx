import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { NewsForm } from "@/components/admin/news-form"
import { updateNewsPost } from "../actions"
import type { NewsPost } from "@/lib/types"

type Params = Promise<{ id: string }>

export const metadata = { title: "Edit post — Admin" }

export default async function EditNewsPostPage({ params }: { params: Params }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from("news_posts").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  const post = data as NewsPost
  const action = updateNewsPost.bind(null, id)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/news"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to news
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">{post.title}</h1>
      </div>
      <NewsForm post={post} action={action} />
    </div>
  )
}
