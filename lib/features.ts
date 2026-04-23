import "server-only"
import { notFound } from "next/navigation"
import { getFeatures } from "@/lib/queries"

/**
 * Page-level toggles. Each key maps to a public route and a human label.
 * The home page is intentionally not togglable.
 */
export const TOGGLEABLE_PAGES = [
  { key: "team", path: "/team", label: "Team", description: "Public team directory + individual profiles." },
  { key: "projects", path: "/projects", label: "Projects", description: "All projects list and detail pages." },
  { key: "events", path: "/events", label: "Events", description: "Upcoming and past events timeline." },
  { key: "news", path: "/news", label: "News", description: "News posts, categories, and press links." },
  { key: "media", path: "/media", label: "Media", description: "Photo gallery and video embeds." },
  { key: "about", path: "/about", label: "About", description: "About page with mission and values." },
  { key: "contact", path: "/contact", label: "Contact", description: "Public contact form that inboxes messages." },
] as const

export type PageKey = (typeof TOGGLEABLE_PAGES)[number]["key"]

/**
 * Section-level feature toggles (don't map to a whole page).
 */
export const TOGGLEABLE_FEATURES = [
  {
    key: "news_links_enabled",
    label: "News links section",
    description: "External press mentions shown under /news.",
    manageHref: "/admin/news-links",
  },
] as const

export type FeatureKey = (typeof TOGGLEABLE_FEATURES)[number]["key"]

/** Returns true when a page is enabled (defaults to true when unset). */
export function isPageEnabled(
  features: { pages?: Partial<Record<PageKey, boolean>> } | null | undefined,
  key: PageKey,
): boolean {
  return features?.pages?.[key] !== false
}

/** Server-only helper: renders a 404 when a page is disabled. Call at the top of a route component. */
export async function guardPage(key: PageKey) {
  const features = await getFeatures()
  if (!isPageEnabled(features, key)) notFound()
}
