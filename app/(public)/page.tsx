import Link from "next/link"
import Image from "next/image"
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  getAchievements,
  getEvents,
  getHero,
  getMembers,
  getNews,
  getProjects,
} from "@/lib/queries"
import { MemberAvatar } from "@/components/member-avatar"
import { ProjectCard } from "@/components/project-card"
import { formatEventDate } from "@/lib/format"
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal"
import { BlueDotMark } from "@/components/bluedot-mark"
import { newsCategoryLabel } from "@/lib/news-categories"

export default async function HomePage() {
  const [hero, achievements, members, projects, news, upcoming] = await Promise.all([
    getHero(),
    getAchievements(),
    getMembers({ publicOnly: true, activeOnly: true }),
    getProjects({ limit: 4 }),
    getNews({ publishedOnly: true, limit: 3 }),
    getEvents({ upcomingOnly: true, limit: 2 }),
  ])

  const leadership = members.slice(0, 6)

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/hero-bluedot.jpg"
            alt=""
            fill
            priority
            className="object-cover opacity-80 dark:opacity-90"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/70 to-background" />
          <div className="grid-bg absolute inset-0 opacity-40" />
        </div>

        <div className="container-page flex flex-col items-start gap-8 pb-24 pt-24 md:pb-32 md:pt-36">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-glass-border glass px-3 py-1 text-xs tracking-wide text-muted-foreground">
              <BlueDotMark animated />
              {hero?.title ?? "Team BlueDot"} — a student-led team from Bangladesh
            </span>
          </Reveal>

          <Reveal delay={0.05}>
            <h1 className="max-w-4xl text-balance font-serif text-5xl leading-[1.02] tracking-tight md:text-7xl">
              {hero?.tagline ?? "A small team with big dreams."}
            </h1>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
              {hero?.subtitle ??
                "We build practical, open technology for agriculture, climate, and community."}
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="neon-ring">
                <Link href={hero?.cta_primary?.href ?? "/team"}>
                  {hero?.cta_primary?.label ?? "Meet the team"}
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="glass border-glass-border">
                <Link href={hero?.cta_secondary?.href ?? "/projects"}>
                  {hero?.cta_secondary?.label ?? "See our work"}
                </Link>
              </Button>
            </div>
          </Reveal>

          {achievements?.items && achievements.items.length > 0 && (
            <Reveal delay={0.25} className="mt-8 w-full">
              <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                {achievements.items.slice(0, 2).map((a) => (
                  <div
                    key={a.title}
                    className="glass flex items-start gap-3 rounded-xl border border-glass-border p-4"
                  >
                    <span className="mt-0.5 inline-flex size-8 items-center justify-center rounded-full border border-glass-border text-[color:var(--neon)]">
                      <Sparkles className="size-4" />
                    </span>
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {a.year}
                      </span>
                      <span className="text-sm font-medium">{a.title}</span>
                      <span className="text-xs text-muted-foreground">{a.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* PROJECTS */}
      <section className="container-page py-20 md:py-28">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">
                Projects
              </p>
              <h2 className="mt-2 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
                Open tools for the <em className="font-serif italic">real</em> world.
              </h2>
            </div>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary"
            >
              All projects
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        <Stagger className="mt-10 grid gap-5 md:grid-cols-2">
          {projects.map((p) => (
            <StaggerItem key={p.id}>
              <ProjectCard project={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* TEAM */}
      <section className="relative border-y border-glass-border">
        <div className="grid-bg absolute inset-0 opacity-30" aria-hidden />
        <div className="container-page relative py-20 md:py-28">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">
                  Team
                </p>
                <h2 className="mt-2 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
                  Six students, <em className="font-serif italic">one</em> small team.
                </h2>
                <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
                  BlueDot is a mix of builders, researchers, and designers — all currently students in Bangladesh. We
                  publish openly and learn in public.
                </p>
              </div>
              <Link
                href="/team"
                className="group inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary"
              >
                Meet everyone
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <Stagger className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-6">
            {leadership.map((m) => (
              <StaggerItem key={m.id}>
                <Link href={`/team/${m.slug}`} className="group flex flex-col items-start gap-3">
                  <MemberAvatar member={m} className="h-24 w-24 md:h-28 md:w-28" />
                  <div>
                    <p className="text-sm font-medium leading-tight transition-colors group-hover:text-primary">
                      {m.full_name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{m.role}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* NEWS + EVENTS */}
      <section className="container-page grid gap-12 py-20 md:grid-cols-3 md:py-28">
        <div className="md:col-span-2">
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">
                  News
                </p>
                <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight md:text-4xl">
                  Latest from the team
                </h2>
              </div>
              <Link href="/news" className="text-sm font-medium hover:text-primary">
                All posts
              </Link>
            </div>
          </Reveal>
          <Stagger className="mt-8 divide-y divide-glass-border border-t border-glass-border">
            {news.map((n) => (
              <StaggerItem key={n.id}>
                <Link href={`/news/${n.slug}`} className="group grid grid-cols-[1fr_auto] gap-6 py-5">
                  <div>
                    {n.category && (
                      <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-[color:var(--neon)]">
                        {newsCategoryLabel(n.category)}
                      </p>
                    )}
                    <p className="font-serif text-xl leading-tight tracking-tight transition-colors group-hover:text-primary md:text-2xl">
                      {n.title}
                    </p>
                    {n.excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{n.excerpt}</p>
                    )}
                  </div>
                  <time className="shrink-0 whitespace-nowrap pt-1 font-mono text-xs tabular-nums text-muted-foreground">
                    {new Date(n.published_at).toLocaleDateString("en", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </time>
                </Link>
              </StaggerItem>
            ))}
            {news.length === 0 && <p className="py-5 text-sm text-muted-foreground">No posts yet.</p>}
          </Stagger>
        </div>

        <aside>
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">
                  Upcoming
                </p>
                <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight">Events</h2>
              </div>
              <Link href="/events" className="text-sm font-medium hover:text-primary">
                All
              </Link>
            </div>
          </Reveal>
          <Stagger className="mt-8 flex flex-col gap-4">
            {upcoming.map((e) => (
              <StaggerItem key={e.id}>
                <div className="glass rounded-xl border border-glass-border p-5 transition-all hover:neon-ring">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[color:var(--neon)]">
                    {e.type ?? "event"}
                  </p>
                  <h3 className="mt-1 font-serif text-xl leading-tight tracking-tight">{e.title}</h3>
                  <div className="mt-3 flex flex-col gap-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <CalendarDays className="size-3.5" />
                      {formatEventDate(e.starts_at, e.ends_at)}
                    </span>
                    {e.location && (
                      <span className="flex items-center gap-2">
                        <MapPin className="size-3.5" />
                        {e.location}
                      </span>
                    )}
                  </div>
                  {e.link_url && (
                    <a
                      href={e.link_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary"
                    >
                      Details <ArrowUpRight className="size-3.5" />
                    </a>
                  )}
                </div>
              </StaggerItem>
            ))}
            {upcoming.length === 0 && (
              <StaggerItem>
                <div className="rounded-xl border border-dashed border-glass-border p-5 text-sm text-muted-foreground">
                  No upcoming events — check back soon.
                </div>
              </StaggerItem>
            )}
          </Stagger>
        </aside>
      </section>
    </>
  )
}
