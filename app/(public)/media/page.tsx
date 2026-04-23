import Image from "next/image"
import { PlayCircle } from "lucide-react"
import { getMedia } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal"
import { VideoEmbed } from "@/components/video-embed"

export const metadata = {
  title: "Media",
  description: "Photos, videos, and visuals from the BlueDot team.",
}

export default async function MediaPage() {
  await guardPage("media")
  const items = await getMedia()

  const videos = items.filter((m) => m.media_type === "video")
  const images = items.filter((m) => m.media_type !== "video")

  return (
    <div className="container-page py-16 md:py-24">
      <Reveal>
        <header className="max-w-3xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">Media</p>
          <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
            Fragments of our <em className="italic">orbit</em>.
          </h1>
          <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            Field visits, hackathon nights, workshops, maps we&apos;re proud of, and videos.
          </p>
        </header>
      </Reveal>

      {items.length === 0 && (
        <div className="mt-16 rounded-2xl border border-dashed border-glass-border p-12 text-center">
          <p className="font-serif text-2xl tracking-tight">No media yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">We&apos;ll upload some soon.</p>
        </div>
      )}

      {videos.length > 0 && (
        <section className="mt-14">
          <Reveal>
            <div className="mb-6 flex items-baseline justify-between border-b border-glass-border pb-3">
              <h2 className="inline-flex items-center gap-2 font-serif text-2xl tracking-tight">
                <PlayCircle className="size-5 text-[color:var(--neon)]" /> Videos
              </h2>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {videos.length.toString().padStart(2, "0")}
              </span>
            </div>
          </Reveal>
          <Stagger className="grid gap-5 md:grid-cols-2">
            {videos.map((m) => (
              <StaggerItem key={m.id}>
                <figure className="flex flex-col gap-3">
                  <VideoEmbed url={m.video_url ?? m.image_url} title={m.title} />
                  {(m.title || m.caption) && (
                    <figcaption>
                      {m.title && <p className="text-sm font-medium">{m.title}</p>}
                      {m.caption && <p className="text-xs text-muted-foreground">{m.caption}</p>}
                    </figcaption>
                  )}
                </figure>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {images.length > 0 && (
        <section className="mt-14">
          <Reveal>
            <div className="mb-6 flex items-baseline justify-between border-b border-glass-border pb-3">
              <h2 className="font-serif text-2xl tracking-tight">Photos</h2>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {images.length.toString().padStart(2, "0")}
              </span>
            </div>
          </Reveal>
          <Stagger className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {images.map((m) => (
              <StaggerItem key={m.id}>
                <div className="group relative aspect-square overflow-hidden rounded-xl border border-glass-border bg-secondary">
                  <Image
                    src={m.image_url}
                    alt={m.title ?? ""}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                  {(m.title || m.caption) && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/95 via-background/60 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                      {m.title && <p className="text-sm font-medium text-foreground">{m.title}</p>}
                      {m.caption && <p className="line-clamp-2 text-xs text-muted-foreground">{m.caption}</p>}
                    </div>
                  )}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </div>
  )
}
