import Link from "next/link"
import Image from "next/image"
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getEvents, getHero, getMembers, getNews, getProjects } from "@/lib/queries"
import { MemberAvatar } from "@/components/member-avatar"
import { ProjectCard } from "@/components/project-card"
import { formatEventDate } from "@/lib/format"

export default async function HomePage() {
  const [hero, members, projects, news, upcoming] = await Promise.all([
    getHero(),
    getMembers({ activeOnly: true }),
    getProjects({ limit: 4 }),
    getNews({ publishedOnly: true, limit: 3 }),
    getEvents({ upcomingOnly: true, limit: 2 }),
  ])

  const leadership = members.filter((m) => m.role !== "Alumni").slice(0, 6)

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/hero-bluedot.jpg"
            alt=""
            fill
            priority
            className="object-cover opacity-60"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/80 to-background" />
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-4 pb-20 pt-24 md:px-6 md:pb-28 md:pt-32">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs tracking-wide text-muted-foreground backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            An independent research collective
          </span>

          <h1 className="max-w-3xl text-balance font-serif text-5xl leading-[1.05] tracking-tight text-foreground md:text-7xl">
            {hero?.tagline ?? "A pale blue dot — a small team of researchers at the edge of planet, data, and people."}
          </h1>

          <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {hero?.subtitle ??
              "We build open tools and human-centered research across climate, cities, and computation."}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href={hero?.cta_primary?.href ?? "/team"}>
                {hero?.cta_primary?.label ?? "Meet the team"}
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={hero?.cta_secondary?.href ?? "/projects"}>
                {hero?.cta_secondary?.label ?? "See our work"}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* RESEARCH / PROJECTS */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20 md:px-6 md:py-28">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Research</p>
            <h2 className="mt-2 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
              Open tools for an <em className="font-serif italic">uncertain</em> planet.
            </h2>
          </div>
          <Link
            href="/projects"
            className="group inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-accent"
          >
            All projects
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>

      {/* TEAM */}
      <section className="border-y border-border/60 bg-secondary/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 md:px-6 md:py-28">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Team</p>
              <h2 className="mt-2 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
                A small group, a <em className="font-serif italic">wide</em> orbit.
              </h2>
              <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
                BlueDot is a mix of earth scientists, engineers, and designers. We publish openly and mentor
                early-career researchers from around the world.
              </p>
            </div>
            <Link
              href="/team"
              className="group inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-accent"
            >
              Meet everyone
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <ul className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-6">
            {leadership.map((m) => (
              <li key={m.id}>
                <Link href={`/team/${m.slug}`} className="group flex flex-col items-start gap-3">
                  <MemberAvatar member={m} className="h-24 w-24 md:h-28 md:w-28" />
                  <div>
                    <p className="text-sm font-medium leading-tight group-hover:text-accent">{m.full_name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{m.role}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* NEWS + EVENTS */}
      <section className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 md:grid-cols-3 md:px-6 md:py-28">
        <div className="md:col-span-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">News</p>
              <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight md:text-4xl">Latest from the lab</h2>
            </div>
            <Link href="/news" className="text-sm font-medium hover:text-accent">
              All posts
            </Link>
          </div>
          <ul className="mt-8 divide-y divide-border/60 border-t border-border/60">
            {news.map((n) => (
              <li key={n.id} className="py-5">
                <Link href={`/news/${n.slug}`} className="group grid grid-cols-[1fr_auto] gap-6">
                  <div>
                    <p className="font-serif text-xl leading-tight tracking-tight group-hover:text-accent md:text-2xl">
                      {n.title}
                    </p>
                    {n.excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{n.excerpt}</p>
                    )}
                  </div>
                  <time className="shrink-0 whitespace-nowrap pt-1 text-xs tabular-nums text-muted-foreground">
                    {new Date(n.published_at).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                  </time>
                </Link>
              </li>
            ))}
            {news.length === 0 && <li className="py-5 text-sm text-muted-foreground">No posts yet.</li>}
          </ul>
        </div>

        <aside>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Upcoming</p>
              <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight">Events</h2>
            </div>
            <Link href="/events" className="text-sm font-medium hover:text-accent">
              All
            </Link>
          </div>
          <ul className="mt-8 flex flex-col gap-4">
            {upcoming.map((e) => (
              <li
                key={e.id}
                className="rounded-lg border border-border/70 bg-card p-5 transition-colors hover:border-accent/60"
              >
                <p className="text-xs uppercase tracking-wider text-accent">{e.type ?? "event"}</p>
                <h3 className="mt-1 font-serif text-xl leading-tight tracking-tight">{e.title}</h3>
                <div className="mt-3 flex flex-col gap-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatEventDate(e.starts_at, e.ends_at)}
                  </span>
                  {e.location && (
                    <span className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" />
                      {e.location}
                    </span>
                  )}
                </div>
                {e.link_url && (
                  <a
                    href={e.link_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-accent"
                  >
                    Details <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </li>
            ))}
            {upcoming.length === 0 && (
              <li className="rounded-lg border border-dashed border-border/70 p-5 text-sm text-muted-foreground">
                No upcoming events — check back soon.
              </li>
            )}
          </ul>
        </aside>
      </section>
    </>
  )
}
