import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { getNewsBySlug } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { formatDate } from "@/lib/format"
import { Markdown } from "@/components/markdown"
import { Reveal } from "@/components/motion/reveal"
import { newsCategoryLabel } from "@/lib/news-categories"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
  const post = await getNewsBySlug(slug)
  if (!post) return { title: "Post not found" }
  return { title: post.title, description: post.excerpt ?? undefined }
}

export default async function NewsPostPage({ params }: { params: Params }) {
  await guardPage("news")
  const { slug } = await params
  const post = await getNewsBySlug(slug)
  if (!post || !post.is_published) notFound()

  return (
    <article className="container-page max-w-3xl py-12 md:py-16">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to news
      </Link>

      <Reveal>
        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <time className="font-mono text-xs uppercase tracking-[0.2em] text-[color:var(--neon)]">
              {formatDate(post.published_at)}
            </time>
            {post.category && (
              <span className="glass rounded-full border border-glass-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {newsCategoryLabel(post.category)}
              </span>
            )}
          </div>
          <h1 className="mt-3 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">{post.title}</h1>
          {post.excerpt && (
            <p className="mt-5 text-pretty text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
          )}
        </header>
      </Reveal>

      {post.cover_url && (
        <Reveal>
          <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-glass-border bg-secondary">
            <Image
              src={post.cover_url}
              alt=""
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
        </Reveal>
      )}

      {post.content && (
        <Reveal>
          <div className="mt-10">
            <Markdown source={post.content} className="markdown text-base" />
          </div>
        </Reveal>
      )}

      {post.tags && post.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-1.5 border-t border-glass-border pt-6">
          {post.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-secondary px-2 py-0.5 font-mono text-xs text-secondary-foreground"
            >
              #{t}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}
