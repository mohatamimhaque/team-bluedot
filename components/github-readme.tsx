import Link from "next/link"
import { Github, ArrowUpRight, Star, GitFork } from "lucide-react"
import { Markdown } from "@/components/markdown"

type GithubInfo = {
  owner: string
  repo: string
  description: string | null
  stars: number | null
  forks: number | null
  readme: string | null
  homepage: string | null
}

function parseRepo(url: string) {
  try {
    const u = new URL(url)
    if (u.hostname !== "github.com") return null
    const [owner, repo] = u.pathname.replace(/^\/+|\/+$/g, "").split("/")
    if (!owner || !repo) return null
    return { owner, repo: repo.replace(/\.git$/, "") }
  } catch {
    return null
  }
}

async function fetchGithub(url: string): Promise<GithubInfo | null> {
  const parsed = parseRepo(url)
  if (!parsed) return null
  const { owner, repo } = parsed

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  }
  // Optional token — if set, avoids the 60/hr unauth'd rate limit.
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

  try {
    const [metaRes, readmeRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers,
        next: { revalidate: 60 * 60, tags: [`gh:${owner}/${repo}`] },
      }),
      fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
        headers: { ...headers, Accept: "application/vnd.github.raw" },
        next: { revalidate: 60 * 60, tags: [`gh:${owner}/${repo}`] },
      }),
    ])

    const meta: {
      description?: string | null
      stargazers_count?: number
      forks_count?: number
      homepage?: string | null
    } = metaRes.ok ? await metaRes.json() : {}
    const readme = readmeRes.ok ? await readmeRes.text() : null

    return {
      owner,
      repo,
      description: meta.description ?? null,
      stars: typeof meta.stargazers_count === "number" ? meta.stargazers_count : null,
      forks: typeof meta.forks_count === "number" ? meta.forks_count : null,
      homepage: meta.homepage ?? null,
      readme,
    }
  } catch {
    return null
  }
}

function rewriteRelativeAssets(readme: string, owner: string, repo: string, branch = "main") {
  // Rewrite relative image paths to raw.githubusercontent.com so they render.
  const base = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}`
  return readme
    .replace(/!\[([^\]]*)\]\((?!https?:|data:|#)([^)]+)\)/g, (_m, alt, path) => `![${alt}](${base}/${path.replace(/^\.?\//, "")})`)
    .replace(/<img([^>]*?)\ssrc=["'](?!https?:|data:|#)([^"']+)["']/gi, (_m, pre, path) => `<img${pre} src="${base}/${path.replace(/^\.?\//, "")}"`)
}

export async function GithubReadme({ url }: { url: string }) {
  const info = await fetchGithub(url)
  if (!info) return null

  const body = info.readme ? rewriteRelativeAssets(info.readme, info.owner, info.repo) : null

  return (
    <section className="mt-12 rounded-2xl border border-glass-border">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-glass-border p-5">
        <div className="flex items-center gap-2.5 text-sm">
          <Github className="size-4 text-muted-foreground" />
          <Link
            href={`https://github.com/${info.owner}/${info.repo}`}
            target="_blank"
            rel="noreferrer"
            className="font-medium hover:text-primary"
          >
            {info.owner}/<span className="font-semibold">{info.repo}</span>
          </Link>
          <ArrowUpRight className="size-3 text-muted-foreground" />
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground tabular-nums">
          {typeof info.stars === "number" && (
            <span className="inline-flex items-center gap-1">
              <Star className="size-3.5" /> {info.stars}
            </span>
          )}
          {typeof info.forks === "number" && (
            <span className="inline-flex items-center gap-1">
              <GitFork className="size-3.5" /> {info.forks}
            </span>
          )}
        </div>
      </header>

      {info.description && (
        <p className="border-b border-glass-border px-5 py-4 text-sm text-muted-foreground">{info.description}</p>
      )}

      {body ? (
        <div className="p-6">
          <Markdown source={body} />
        </div>
      ) : (
        <div className="p-6 text-sm text-muted-foreground">README not available.</div>
      )}
    </section>
  )
}
