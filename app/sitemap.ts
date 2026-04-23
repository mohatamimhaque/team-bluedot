import type { MetadataRoute } from "next"
import { getMembers, getProjects, getNews, getEvents } from "@/lib/queries"

function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
  ).replace(/\/$/, "")
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const now = new Date()

  const staticPaths: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/team`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/news`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/events`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/media`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ]

  try {
    const [members, projects, news, events] = await Promise.all([
      getMembers({ publicOnly: true }),
      getProjects(),
      getNews({ publishedOnly: true }),
      getEvents(),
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
