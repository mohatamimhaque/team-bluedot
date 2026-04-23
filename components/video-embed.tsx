import { cn } from "@/lib/utils"

function parseYouTube(url: string): string | null {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, "")
    if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null
    if (host.endsWith("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v")
      const parts = u.pathname.split("/").filter(Boolean)
      if (parts[0] === "embed" || parts[0] === "shorts") return parts[1] ?? null
    }
    return null
  } catch {
    return null
  }
}

function isFacebookVideo(url: string): boolean {
  try {
    const u = new URL(url)
    return /(^|\.)facebook\.com$/.test(u.hostname) || u.hostname === "fb.watch"
  } catch {
    return false
  }
}

export function VideoEmbed({
  url,
  title,
  className,
}: {
  url: string
  title?: string | null
  className?: string
}) {
  const ytId = parseYouTube(url)
  if (ytId) {
    return (
      <div className={cn("relative aspect-video overflow-hidden rounded-xl border border-glass-border glass", className)}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${ytId}`}
          title={title ?? "YouTube video"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    )
  }

  if (isFacebookVideo(url)) {
    const src = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`
    return (
      <div className={cn("relative aspect-video overflow-hidden rounded-xl border border-glass-border glass", className)}>
        <iframe
          src={src}
          title={title ?? "Facebook video"}
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    )
  }

  // Direct video file fallback
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
    return (
      <div className={cn("relative aspect-video overflow-hidden rounded-xl border border-glass-border glass", className)}>
        <video src={url} controls preload="metadata" className="absolute inset-0 h-full w-full object-cover">
          <track kind="captions" />
        </video>
      </div>
    )
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "flex items-center justify-center rounded-xl border border-glass-border glass p-8 text-sm text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      Open video ↗
    </a>
  )
}
