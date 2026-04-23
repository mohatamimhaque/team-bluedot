import { createClient } from "@/lib/supabase/server"
import type {
  AboutSettings,
  AchievementsSettings,
  BrandingSettings,
  ContactSettings,
  EventItem,
  FeaturesSettings,
  HeroSettings,
  MediaItem,
  Member,
  NavItem,
  NavSettings,
  NewsLink,
  NewsPost,
  Project,
  ProjectWithMembers,
} from "@/lib/types"

const DEFAULT_NAV: NavItem[] = [
  { label: "Home", href: "/", visible: true, sort_order: 1 },
  { label: "Team", href: "/team", visible: true, sort_order: 2 },
  { label: "Projects", href: "/projects", visible: true, sort_order: 3 },
  { label: "News", href: "/news", visible: true, sort_order: 4 },
  { label: "Events", href: "/events", visible: true, sort_order: 5 },
  { label: "Media", href: "/media", visible: true, sort_order: 6 },
  { label: "About", href: "/about", visible: true, sort_order: 7 },
  { label: "Contact", href: "/contact", visible: true, sort_order: 8 },
]

const DEFAULT_BRANDING: BrandingSettings = {
  site_name: "BlueDot",
  logo_url: null,
  footer_tagline:
    "A small team with big dreams. Student-led, Bangladesh-based. Building practical, open technology for agriculture, climate, and community.",
}

export async function getSetting<T>(key: string): Promise<T | null> {
  const supabase = await createClient()
  const { data } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle()
  return (data?.value as T) ?? null
}

export async function getHero() {
  return getSetting<HeroSettings>("hero")
}

export async function getAbout() {
  return getSetting<AboutSettings>("about")
}

export async function getContact() {
  return getSetting<ContactSettings>("contact")
}

export async function getAchievements() {
  return getSetting<AchievementsSettings>("achievements")
}

export async function getMemberPermissions(): Promise<string[]> {
  const v = await getSetting<{ allowed?: string[] }>("member_permissions")
  if (Array.isArray(v?.allowed)) return v!.allowed.filter((x) => typeof x === "string")
  return [
    "photo_url",
    "bio",
    "description",
    "education",
    "extracurricular",
    "interests",
    "skills",
    "title",
    "affiliation",
    "social_github",
    "social_facebook",
    "social_linkedin",
    "social_youtube",
    "social_twitter",
    "social_scholar",
    "social_website",
    "social_orcid",
    "social_telegram",
    "social_whatsapp",
  ]
}

export async function getBranding(): Promise<BrandingSettings> {
  const v = await getSetting<Partial<BrandingSettings>>("branding")
  return {
    site_name: v?.site_name?.trim() || DEFAULT_BRANDING.site_name,
    logo_url: v?.logo_url || null,
    footer_tagline: v?.footer_tagline || DEFAULT_BRANDING.footer_tagline,
  }
}

export async function getNav(opts: { visibleOnly?: boolean } = {}): Promise<NavItem[]> {
  const v = await getSetting<NavSettings>("nav")
  const items = (v?.items && v.items.length > 0 ? v.items : DEFAULT_NAV)
    .map((i) => ({
      label: (i.label ?? "").trim() || "Untitled",
      href: (i.href ?? "").trim() || "/",
      visible: i.visible !== false,
      sort_order: typeof i.sort_order === "number" ? i.sort_order : 999,
    }))
    .sort((a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999))
  return opts.visibleOnly ? items.filter((i) => i.visible) : items
}

export async function getMembers(opts: { activeOnly?: boolean; publicOnly?: boolean } = {}) {
  const supabase = await createClient()
  let q = supabase.from("members").select("*").order("sort_order", { ascending: true })
  if (opts.activeOnly) q = q.eq("is_active", true)
  if (opts.publicOnly) q = q.eq("is_public", true)
  const { data } = await q
  return (data ?? []) as Member[]
}

export async function getMemberBySlug(slug: string) {
  const supabase = await createClient()
  const { data } = await supabase.from("members").select("*").eq("slug", slug).maybeSingle()
  return (data ?? null) as Member | null
}

export async function getProjects(opts: { limit?: number; status?: string; featuredOnly?: boolean } = {}) {
  const supabase = await createClient()
  let q = supabase
    .from("projects")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
  if (opts.status) q = q.eq("status", opts.status)
  if (opts.featuredOnly) q = q.eq("is_featured", true)
  if (opts.limit) q = q.limit(opts.limit)
  const { data } = await q
  return (data ?? []) as Project[]
}

export async function getProjectBySlug(slug: string): Promise<ProjectWithMembers | null> {
  const supabase = await createClient()
  const { data: project } = await supabase.from("projects").select("*").eq("slug", slug).maybeSingle()
  if (!project) return null

  const { data: links } = await supabase
    .from("project_members")
    .select("role, members(id, slug, full_name, role, title, photo_url)")
    .eq("project_id", project.id)

  const members = (links ?? []).map((l: any) => ({
    ...l.members,
    project_role: l.role ?? null,
  }))

  return { ...(project as Project), members }
}

export async function getProjectMembersForMember(memberId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("project_members")
    .select("role, projects(*)")
    .eq("member_id", memberId)
  return (data ?? []).map((l: any) => ({ ...(l.projects as Project), member_role: l.role as string | null }))
}

export async function getEvents(opts: { upcomingOnly?: boolean; limit?: number } = {}) {
  const supabase = await createClient()
  let q = supabase.from("events").select("*")
  if (opts.upcomingOnly) {
    q = q.gte("starts_at", new Date().toISOString()).order("starts_at", { ascending: true })
  } else {
    q = q.order("starts_at", { ascending: false })
  }
  if (opts.limit) q = q.limit(opts.limit)
  const { data } = await q
  return (data ?? []) as EventItem[]
}

export async function getNews(
  opts: { limit?: number; publishedOnly?: boolean; category?: string } = { publishedOnly: true },
) {
  const supabase = await createClient()
  let q = supabase.from("news_posts").select("*").order("published_at", { ascending: false })
  if (opts.publishedOnly) q = q.eq("is_published", true)
  if (opts.category) q = q.eq("category", opts.category)
  if (opts.limit) q = q.limit(opts.limit)
  const { data } = await q
  return (data ?? []) as NewsPost[]
}

export async function getNewsBySlug(slug: string) {
  const supabase = await createClient()
  const { data } = await supabase.from("news_posts").select("*").eq("slug", slug).maybeSingle()
  return (data ?? null) as NewsPost | null
}

export async function getFeatures(): Promise<FeaturesSettings> {
  const v = await getSetting<FeaturesSettings>("features")
  const p = v?.pages ?? {}
  return {
    news_links_enabled: v?.news_links_enabled !== false,
    pages: {
      team: p.team !== false,
      projects: p.projects !== false,
      events: p.events !== false,
      news: p.news !== false,
      media: p.media !== false,
      about: p.about !== false,
      contact: p.contact !== false,
    },
  }
}

export async function getNewsLinks(
  opts: { visibleOnly?: boolean; limit?: number } = {},
): Promise<NewsLink[]> {
  const supabase = await createClient()
  let q = supabase
    .from("news_links")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("published_on", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
  if (opts.visibleOnly) q = q.eq("is_visible", true)
  if (opts.limit) q = q.limit(opts.limit)
  const { data } = await q
  return (data ?? []) as NewsLink[]
}

export async function getNewsLinkById(id: string): Promise<NewsLink | null> {
  const supabase = await createClient()
  const { data } = await supabase.from("news_links").select("*").eq("id", id).maybeSingle()
  return (data ?? null) as NewsLink | null
}

export async function getMedia(opts: { category?: string; limit?: number } = {}) {
  const supabase = await createClient()
  let q = supabase
    .from("media_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
  if (opts.category) q = q.eq("category", opts.category)
  if (opts.limit) q = q.limit(opts.limit)
  const { data } = await q
  return (data ?? []) as MediaItem[]
}
