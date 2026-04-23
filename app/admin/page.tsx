import Link from "next/link"
import {
  ArrowRight,
  Users,
  FolderKanban,
  CalendarDays,
  Newspaper,
  Link2,
  MessageSquare,
  ImageIcon,
  ShieldCheck,
} from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { formatShortDate, formatDate } from "@/lib/format"
import { isR2Configured } from "@/lib/r2"
import { getFeatures } from "@/lib/queries"
import { TOGGLEABLE_PAGES, TOGGLEABLE_FEATURES, isPageEnabled } from "@/lib/features"
import { FeatureToggle } from "@/components/admin/feature-toggle"

export const metadata = { title: "Dashboard" }

async function getCounts() {
  const supabase = await createClient()
  const [members, projects, events, news, newsLinks, media, unread] = await Promise.all([
    supabase.from("members").select("id", { count: "exact", head: true }),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("events").select("id", { count: "exact", head: true }),
    supabase.from("news_posts").select("id", { count: "exact", head: true }),
    supabase.from("news_links").select("id", { count: "exact", head: true }),
    supabase.from("media_items").select("id", { count: "exact", head: true }),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
  ])
  return {
    members: members.count ?? 0,
    projects: projects.count ?? 0,
    events: events.count ?? 0,
    news: news.count ?? 0,
    newsLinks: newsLinks.count ?? 0,
    media: media.count ?? 0,
    unread: unread.count ?? 0,
  }
}

async function getRecentMessages() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5)
  return data ?? []
}

async function getCurrentAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  return {
    email: user.email ?? "admin",
    signedInAt: user.last_sign_in_at ?? user.created_at ?? null,
  }
}

export default async function AdminDashboardPage() {
  const [counts, messages, admin, features] = await Promise.all([
    getCounts(),
    getRecentMessages(),
    getCurrentAdmin(),
    getFeatures(),
  ])
  const r2Ok = isR2Configured()

  const tiles = [
    { label: "Members", count: counts.members, href: "/admin/members", icon: Users },
    { label: "Projects", count: counts.projects, href: "/admin/projects", icon: FolderKanban },
    { label: "Events", count: counts.events, href: "/admin/events", icon: CalendarDays },
    { label: "News posts", count: counts.news, href: "/admin/news", icon: Newspaper },
    { label: "News links", count: counts.newsLinks, href: "/admin/news-links", icon: Link2 },
    { label: "Media items", count: counts.media, href: "/admin/media", icon: ImageIcon },
    { label: "Unread messages", count: counts.unread, href: "/admin/messages", icon: MessageSquare, accent: true },
  ]

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Overview</p>
        <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">Dashboard</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          A snapshot of the BlueDot website. Jump into any section to edit content.
        </p>
      </header>

      {admin && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/70 bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Signed in as</p>
              <p className="font-medium">{admin.email}</p>
              {admin.signedInAt && (
                <p className="text-xs text-muted-foreground">Last sign-in {formatDate(admin.signedInAt)}</p>
              )}
            </div>
          </div>
          <Link
            href="/admin/settings"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-accent hover:underline"
          >
            Account & site settings
          </Link>
        </section>
      )}

      {!r2Ok && (
        <div className="rounded-lg border border-accent/50 bg-accent/10 p-4 text-sm">
          <p className="font-medium">Cloudflare R2 is not fully configured.</p>
          <p className="mt-1 text-muted-foreground">
            Image uploads will fall back to pasting URLs. Set <code className="font-mono text-xs">R2_ACCOUNT_ID</code>,{" "}
            <code className="font-mono text-xs">R2_ACCESS_KEY_ID</code>,{" "}
            <code className="font-mono text-xs">R2_SECRET_ACCESS_KEY</code>,{" "}
            <code className="font-mono text-xs">R2_BUCKET_NAME</code>, and{" "}
            <code className="font-mono text-xs">R2_PUBLIC_URL</code> in project env vars.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(({ label, count, href, icon: Icon, accent }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-4 rounded-xl border border-border/70 bg-card p-5 transition-colors hover:border-accent/60"
          >
            <div
              className={
                accent
                  ? "flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent"
                  : "flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-foreground/80"
              }
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className="mt-0.5 font-serif text-3xl tabular-nums tracking-tight">{count}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>
        ))}
      </div>

      <section className="rounded-xl border border-border/70 bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-border/60 p-5">
          <div>
            <h2 className="font-serif text-xl tracking-tight">Visibility controls</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Toggle public pages and feature blocks on or off. Changes save instantly.
            </p>
          </div>
          <Link
            href="/admin/settings"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-accent hover:underline"
          >
            All settings
          </Link>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOGGLEABLE_PAGES.map((p) => (
            <FeatureToggle
              key={`page-${p.key}`}
              scope="page"
              flagKey={p.key}
              enabled={isPageEnabled(features, p.key)}
              label={`Page: ${p.label}`}
              description={p.description}
              size="sm"
            />
          ))}
          {TOGGLEABLE_FEATURES.map((f) => (
            <FeatureToggle
              key={`feature-${f.key}`}
              scope="feature"
              flagKey={f.key}
              enabled={(features as Record<string, unknown>)[f.key] !== false}
              label={f.label}
              description={f.description}
              size="sm"
            />
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border/70 bg-card">
        <div className="flex items-center justify-between border-b border-border/60 p-5">
          <h2 className="font-serif text-xl tracking-tight">Recent contact messages</h2>
          <Link href="/admin/messages" className="text-sm text-muted-foreground hover:text-accent">
            View all
          </Link>
        </div>
        {messages.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">No messages yet.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {messages.map((m) => (
              <li key={m.id} className="flex items-start justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{m.name}</span>
                    <span className="text-muted-foreground">{m.email}</span>
                    {!m.is_read && (
                      <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-accent">
                        New
                      </span>
                    )}
                  </p>
                  {m.subject && <p className="mt-1 text-sm">{m.subject}</p>}
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{m.message}</p>
                </div>
                <time className="shrink-0 text-xs text-muted-foreground">{formatShortDate(m.created_at)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
