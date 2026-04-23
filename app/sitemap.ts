import type { MetadataRoute } from "next"
import { getMembers, getProjects, getNews, getEvents, getFeatures } from "@/lib/queries"
import { isPageEnabled } from "@/lib/features"

function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
  ).replace(/\/$/, "")
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const now = new Date()
  const features = await getFeatures()

  const staticPaths: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
  ]
  const staticPageMap: Array<{
    key: Parameters<typeof isPageEnabled>[1]
    url: string
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
    priority: number
  }> = [
    { key: "team", url: `${base}/team`, changeFrequency: "weekly", priority: 0.9 },
    { key: "projects", url: `${base}/projects`, changeFrequency: "weekly", priority: 0.9 },
    { key: "news", url: `${base}/news`, changeFrequency: "daily", priority: 0.8 },
    { key: "events", url: `${base}/events`, changeFrequency: "weekly", priority: 0.7 },
    { key: "media", url: `${base}/media`, changeFrequency: "weekly", priority: 0.5 },
    { key: "about", url: `${base}/about`, changeFrequency: "monthly", priority: 0.6 },
    { key: "contact", url: `${base}/contact`, changeFrequency: "monthly", priority: 0.6 },
  ]
  for (const p of staticPageMap) {
    if (isPageEnabled(features, p.key)) {
      staticPaths.push({ url: p.url, lastModified: now, changeFrequency: p.changeFrequency, priority: p.priority })
    }
  }

  try {
    const [members, projects, news, events] = await Promise.all([
      isPageEnabled(features, "team") ? getMembers({ publicOnly: true }) : Promise.resolve([]),
      isPageEnabled(features, "projects") ? getProjects() : Promise.resolve([]),
      isPageEnabled(features, "news") ? getNews({ publishedOnly: true }) : Promise.resolve([]),
      isPageEnabled(features, "events") ? getEvents() : Promise.resolve([]),
    ])
    return [
      ...staticPaths,
      ...members.map((m) => ({
        url: `${base}/team/${m.slug}`,
        lastModified: new Date(m.updated_at ?? now),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      ...projects.map((p) => ({
        url: `${base}/projects/${p.slug}`,
        lastModified: new Date(p.updated_at ?? now),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      ...news.map((n) => ({
        url: `${base}/news/${n.slug}`,
        lastModified: new Date(n.updated_at ?? n.published_at ?? now),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
      ...events.map((e) => ({
        url: `${base}/events#${e.slug}`,
        lastModified: new Date(e.updated_at ?? now),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ]
  } catch {
    return staticPaths
  }
}
