import Link from "next/link"
import { getNews } from "@/lib/queries"
import { formatShortDate } from "@/lib/format"
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal"
import { newsCategoryLabel } from "@/lib/news-categories"

export const metadata = {
  title: "News",
  description: "Announcements, achievements, releases and opportunities from Team BlueDot.",
}

export default async function NewsPage() {
  const posts = await getNews({ publishedOnly: true })

  return (
    <div className="container-page max-w-3xl py-16 md:py-24">
      <Reveal>
        <header>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">News</p>
          <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
            Notes from the <em className="italic">team</em>.
          </h1>
          <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            Achievements, releases, announcements, and occasional reflections.
          </p>
        </header>
      </Reveal>

      <Stagger className="mt-12 flex flex-col divide-y divide-glass-border border-y border-glass-border">
        {posts.map((p) => (
          <StaggerItem key={p.id}>
            <Link href={`/news/${p.slug}`} className="group flex flex-col gap-2 py-8">
              <div className="flex items-center gap-3">
                <time className="font-mono text-xs tabular-nums uppercase tracking-widest text-muted-foreground">
                  {formatShortDate(p.published_at)}
                </time>
                {p.category && (
                  <span className="glass rounded-full border border-glass-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[color:var(--neon)]">
                    {newsCategoryLabel(p.category)}
                  </span>
                )}
              </div>
              <h2 className="font-serif text-3xl leading-tight tracking-tight transition-colors group-hover:text-primary md:text-4xl">
                {p.title}
              </h2>
              {p.excerpt && <p className="text-pretty text-base leading-relaxed text-muted-foreground">{p.excerpt}</p>}
              {p.tags && p.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] text-secondary-foreground"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          </StaggerItem>
        ))}
        {posts.length === 0 && (
          <StaggerItem>
            <p className="py-8 text-sm text-muted-foreground">No posts yet.</p>
          </StaggerItem>
        )}
      </Stagger>
    </div>
  )
}
