import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { getNewsBySlug } from "@/lib/queries"
import { formatDate } from "@/lib/format"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
  const post = await getNewsBySlug(slug)
  if (!post) return { title: "Post not found" }
  return { title: post.title, description: post.excerpt ?? undefined }
}

export default async function NewsPostPage({ params }: { params: Params }) {
  const { slug } = await params
  const post = await getNewsBySlug(slug)
  if (!post || !post.is_published) notFound()

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-16">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to news
      </Link>

      <header className="mt-8">
        <time className="text-xs uppercase tracking-[0.18em] text-accent">{formatDate(post.published_at)}</time>
        <h1 className="mt-3 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">{post.title}</h1>
        {post.excerpt && (
          <p className="mt-5 text-pretty text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
        )}
      </header>

      {post.cover_url && (
        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border/70 bg-secondary">
          <Image src={post.cover_url || "/placeholder.svg"} alt="" fill className="object-cover" priority sizes="(max-width: 768px) 100vw, 768px" />
        </div>
      )}

      {post.content && (
        <div className="prose prose-neutral mt-10 max-w-none whitespace-pre-line text-pretty text-base leading-relaxed text-foreground">
          {post.content}
        </div>
      )}

      {post.tags && post.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-1.5 border-t border-border/60 pt-6">
          {post.tags.map((t) => (
            <span key={t} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
              #{t}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}
