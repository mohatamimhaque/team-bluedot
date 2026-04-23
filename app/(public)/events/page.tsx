import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react"
import { getEvents } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { formatEventDate } from "@/lib/format"
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal"

export const metadata = {
  title: "Events",
  description: "Events Team BlueDot is organizing or joining — workshops, hackathons, talks.",
}

export default async function EventsPage() {
  await guardPage("events")
  const all = await getEvents()
  const now = Date.now()
  const upcoming = all.filter((e) => new Date(e.starts_at).getTime() >= now).reverse()
  const past = all.filter((e) => new Date(e.starts_at).getTime() < now)

  return (
    <div className="container-page max-w-5xl py-16 md:py-24">
      <Reveal>
        <header className="max-w-3xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">Events</p>
          <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
            Come say <em className="italic">hi</em>.
          </h1>
          <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            Hackathons, workshops, talks and open sessions — in person in Bangladesh and online.
          </p>
        </header>
      </Reveal>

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
      <Reveal>
        <div className="mb-6 flex items-baseline justify-between border-b border-glass-border pb-3">
          <h2 className="font-serif text-2xl tracking-tight">{title}</h2>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {items.length.toString().padStart(2, "0")} {items.length === 1 ? "event" : "events"}
          </span>
        </div>
      </Reveal>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyNote ?? "Nothing here."}</p>
      ) : (
        <Stagger className="flex flex-col gap-3">
          {items.map((e) => (
            <StaggerItem key={e.id}>
              <div className="glass group flex flex-col gap-3 rounded-2xl border border-glass-border p-5 transition-all hover:neon-ring md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">{e.type ?? "event"}</span>
                    {e.is_featured && (
                      <span className="rounded-full border border-[color:var(--neon)]/40 px-2 py-0.5 text-[color:var(--neon)]">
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
                      <CalendarDays className="size-3.5" />
                      {formatEventDate(e.starts_at, e.ends_at)}
                    </span>
                    {e.location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="size-3.5" />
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
                    className="glass inline-flex items-center gap-1 self-start rounded-full border border-glass-border px-3 py-1.5 text-sm hover:text-primary md:self-center"
                  >
                    Details <ArrowUpRight className="size-3.5" />
                  </a>
                )}
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  )
}
