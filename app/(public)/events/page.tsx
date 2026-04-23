import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react"
import { getEvents } from "@/lib/queries"
import { formatEventDate } from "@/lib/format"

export const metadata = {
  title: "Events",
  description: "Upcoming and past events hosted or attended by BlueDot.",
}

export default async function EventsPage() {
  const all = await getEvents()
  const now = Date.now()
  const upcoming = all.filter((e) => new Date(e.starts_at).getTime() >= now).reverse() // ASC
  const past = all.filter((e) => new Date(e.starts_at).getTime() < now)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-16 md:px-6 md:py-24">
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Events</p>
        <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
          Meet us <em className="font-serif italic">in orbit</em>.
        </h1>
        <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Workshops, open houses, and conference sessions — in person and online.
        </p>
      </header>

      <Section title="Upcoming" items={upcoming} emptyNote="Nothing scheduled yet — check back soon." />
      <Section title="Past" items={past} />
    </div>
  )
}

function Section({
  title,
  items,
  emptyNote,
}: {
  title: string
  items: Awaited<ReturnType<typeof getEvents>>
  emptyNote?: string
}) {
  return (
    <section className="mt-16">
      <div className="mb-6 flex items-baseline justify-between border-b border-border/60 pb-3">
        <h2 className="font-serif text-2xl tracking-tight">{title}</h2>
        <span className="text-xs tabular-nums text-muted-foreground">
          {items.length} {items.length === 1 ? "event" : "events"}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyNote ?? "Nothing here."}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((e) => (
            <li
              key={e.id}
              className="group flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-5 transition-colors hover:border-accent/60 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 uppercase tracking-wider text-accent-foreground">
                    {e.type ?? "event"}
                  </span>
                  {e.is_featured && (
                    <span className="rounded-full border border-accent/40 px-2 py-0.5 uppercase tracking-wider text-accent">
                      Featured
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-serif text-2xl leading-tight tracking-tight">{e.title}</h3>
                {e.description && (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{e.description}</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatEventDate(e.starts_at, e.ends_at)}
                  </span>
                  {e.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {e.location}
                    </span>
                  )}
                </div>
              </div>
              {e.link_url && (
                <a
                  href={e.link_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 self-start rounded-full border border-border/70 bg-secondary/40 px-3 py-1.5 text-sm hover:border-accent/60 hover:text-accent md:self-center"
                >
                  Details <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
