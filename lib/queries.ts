import { createClient } from "@/lib/supabase/server"
import type {
  AboutSettings,
  AchievementsSettings,
  ContactSettings,
  EventItem,
  HeroSettings,
  MediaItem,
  Member,
  NewsPost,
  Project,
  ProjectWithMembers,
} from "@/lib/types"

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

export async function getProjects(opts: { limit?: number; status?: string } = {}) {
  const supabase = await createClient()
  let q = supabase.from("projects").select("*").order("sort_order", { ascending: true })
  if (opts.status) q = q.eq("status", opts.status)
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
