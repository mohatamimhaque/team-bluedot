import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { getNews, getNewsLinks, getFeatures } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { formatShortDate } from "@/lib/format"
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal"
import { NEWS_CATEGORIES, newsCategoryLabel } from "@/lib/news-categories"
import { cn } from "@/lib/utils"

export const metadata = {
  title: "News",
  description: "Announcements, achievements, releases and opportunities from Team BlueDot.",
}

type SearchParams = Promise<{ category?: string }>

export default async function NewsPage({ searchParams }: { searchParams: SearchParams }) {
  await guardPage("news")
  const { category } = await searchParams
  const selected =
    category && NEWS_CATEGORIES.some((c) => c.value === category) ? category : undefined

  const [posts, features] = await Promise.all([
    getNews({ publishedOnly: true, category: selected }),
    getFeatures(),
  ])
  const pressLinks =
    features.news_links_enabled !== false ? await getNewsLinks({ visibleOnly: true }) : []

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

      <Reveal delay={0.05}>
        <nav
          aria-label="Filter news by category"
          className="mt-8 flex flex-wrap items-center gap-2 border-b border-glass-border pb-6"
        >
          <FilterLink href="/news" active={!selected}>
            All
          </FilterLink>
          {NEWS_CATEGORIES.map((c) => (
            <FilterLink key={c.value} href={`/news?category=${c.value}`} active={selected === c.value}>
              {c.label}
            </FilterLink>
          ))}
        </nav>
      </Reveal>

      <Stagger className="mt-4 flex flex-col divide-y divide-glass-border border-b border-glass-border">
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
            <p className="py-10 text-sm text-muted-foreground">
              {selected
                ? `No posts under “${newsCategoryLabel(selected)}” yet.`
                : "No posts yet."}
            </p>
          </StaggerItem>
        )}
      </Stagger>

      {pressLinks.length > 0 && (
        <Reveal delay={0.08}>
          <section aria-labelledby="press-heading" className="mt-16 border-t border-glass-border pt-12">
            <header className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">
                  In the press
                </p>
                <h2 id="press-heading" className="mt-2 font-serif text-3xl tracking-tight md:text-4xl">
                  Where we&apos;ve been mentioned
                </h2>
              </div>
              <p className="max-w-sm text-sm text-muted-foreground">
                A growing list of external articles, interviews, and features about BlueDot.
              </p>
            </header>

            <ul className="mt-8 flex flex-col divide-y divide-glass-border">
              {pressLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex flex-col gap-2 py-6 transition-colors"
                  >
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      {l.published_on && (
                        <time className="font-mono tabular-nums uppercase tracking-widest text-muted-foreground">
                          {formatShortDate(l.published_on)}
                        </time>
                      )}
                      {l.source && (
                        <span className="glass rounded-full border border-glass-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[color:var(--neon)]">
                          {l.source}
                        </span>
                      )}
                    </div>
                    <h3 className="flex items-start gap-2 font-serif text-2xl leading-tight tracking-tight transition-colors group-hover:text-primary md:text-3xl">
                      <span className="text-balance">{l.title}</span>
                      <ExternalLink className="mt-1.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </h3>
                    {l.description && (
                      <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                        {l.description}
                      </p>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      )}
    </div>
  )
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full border px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors",
        active
          ? "border-[color:var(--neon)]/70 bg-[color:var(--neon)]/10 text-[color:var(--neon)]"
          : "border-glass-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
      )}
    >
      {children}
    </Link>
  )
}
