import Link from "next/link"
import { getNews } from "@/lib/queries"
import { formatShortDate } from "@/lib/format"

export const metadata = {
  title: "News",
  description: "Announcements, releases, and updates from BlueDot.",
}

export default async function NewsPage() {
  const posts = await getNews({ publishedOnly: true })

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 md:px-6 md:py-24">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">News</p>
        <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
          Notes from the lab.
        </h1>
        <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Releases, announcements, and occasional reflections on the state of open environmental research.
        </p>
      </header>

      <ul className="mt-12 flex flex-col divide-y divide-border/60 border-y border-border/60">
        {posts.map((p) => (
          <li key={p.id}>
            <Link href={`/news/${p.slug}`} className="group flex flex-col gap-2 py-8">
              <time className="text-xs tabular-nums uppercase tracking-wider text-muted-foreground">
                {formatShortDate(p.published_at)}
              </time>
              <h2 className="font-serif text-3xl leading-tight tracking-tight group-hover:text-accent md:text-4xl">
                {p.title}
              </h2>
              {p.excerpt && (
                <p className="text-pretty text-base leading-relaxed text-muted-foreground">{p.excerpt}</p>
              )}
              {p.tags && p.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          </li>
        ))}
        {posts.length === 0 && <li className="py-8 text-sm text-muted-foreground">No posts yet.</li>}
      </ul>
    </div>
  )
}
