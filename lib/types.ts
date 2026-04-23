export type SocialLinks = {
  github?: string
  scholar?: string
  linkedin?: string
  twitter?: string
  x?: string
  facebook?: string
  youtube?: string
  telegram?: string
  whatsapp?: string
  website?: string
  orcid?: string
}

export type Member = {
  id: string
  slug: string
  full_name: string
  role: string
  title: string | null
  affiliation: string | null
  email: string | null
  photo_url: string | null
  bio: string | null
  description: string | null
  education: string | null
  extracurricular: string | null
  interests: string[] | null
  skills: string[] | null
  social: SocialLinks | null
  is_active: boolean
  is_public: boolean
  sort_order: number
  user_id?: string | null
  must_change_password?: boolean
  editable_fields?: { allowed: string[] } | string[] | null
  created_at: string
  updated_at: string
}

export type ProjectLinks = {
  github?: string
  paper?: string
  site?: string
  demo?: string
}

export type Project = {
  id: string
  slug: string
  title: string
  summary: string | null
  description: string | null
  status: "active" | "completed" | "archived" | string
  tags: string[] | null
  cover_url: string | null
  links: ProjectLinks | null
  started_on: string | null
  ended_on: string | null
  sort_order: number
  is_featured: boolean
  created_at: string
  updated_at: string
}

export type ProjectWithMembers = Project & {
  members: Array<Pick<Member, "id" | "slug" | "full_name" | "role" | "title" | "photo_url"> & { project_role: string | null }>
}

export type EventItem = {
  id: string
  slug: string
  title: string
  description: string | null
  location: string | null
  starts_at: string
  ends_at: string | null
  cover_url: string | null
  link_url: string | null
  type: string | null
  is_featured: boolean
  created_at: string
  updated_at: string
}

export type NewsCategory = "announcement" | "achievement" | "release" | "opportunity" | "update"

export type NewsPost = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content: string | null
  cover_url: string | null
  author_id: string | null
  is_published: boolean
  published_at: string
  tags: string[] | null
  category: string | null
  created_at: string
  updated_at: string
}

export type MediaType = "image" | "video"

export type MediaItem = {
  id: string
  title: string | null
  caption: string | null
  image_url: string
  video_url: string | null
  media_type: MediaType | string
  category: string | null
  taken_at: string | null
  sort_order: number
  created_at: string
}

export type ContactMessage = {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  is_read: boolean
  created_at: string
}

export type SiteSetting<T = Record<string, unknown>> = {
  key: string
  value: T
  updated_at: string
}

export type HeroSettings = {
  title: string
  tagline: string
  subtitle: string
  cta_primary?: { label: string; href: string }
  cta_secondary?: { label: string; href: string }
}

export type AboutSettings = {
  headline: string
  body: string
  values: Array<{ title: string; body: string }>
}

export type ContactSettings = {
  email: string
  location: string
  social: SocialLinks
}

export type Achievement = { title: string; detail: string; year: string }
export type AchievementsSettings = { items: Achievement[] }

export type BrandingSettings = {
  site_name: string
  logo_url: string | null
  footer_tagline?: string
}

export type NavItem = {
  label: string
  href: string
  visible: boolean
  sort_order?: number
}

export type NavSettings = {
  items: NavItem[]
}

export type NewsLink = {
  id: string
  title: string
  url: string
  source: string | null
  description: string | null
  published_on: string | null
  is_visible: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type FeaturesSettings = {
  news_links_enabled?: boolean
  pages?: {
    team?: boolean
    projects?: boolean
    events?: boolean
    news?: boolean
    media?: boolean
    about?: boolean
    contact?: boolean
  }
}
