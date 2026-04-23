import Image from "next/image"
import { getMedia } from "@/lib/queries"

export const metadata = {
  title: "Media",
  description: "Photos, field work, and visuals from the BlueDot team.",
}

export default async function MediaPage() {
  const items = await getMedia()

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Media</p>
        <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
          Fragments of our <em className="font-serif italic">orbit</em>.
        </h1>
        <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Field work, maps we&apos;re proud of, lab photos, and visuals from our projects.
        </p>
      </header>

      {items.length === 0 ? (
        <div className="mt-16 rounded-xl border border-dashed border-border/70 p-12 text-center">
          <p className="font-serif text-2xl tracking-tight">No media yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            The team will upload photos here soon.
          </p>
        </div>
      ) : (
        <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {items.map((m) => (
            <li key={m.id} className="group relative aspect-square overflow-hidden rounded-lg border border-border/70 bg-secondary">
              <Image
                src={m.image_url || "/placeholder.svg"}
                alt={m.title ?? ""}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
              {(m.title || m.caption) && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 via-background/60 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                  {m.title && <p className="text-sm font-medium text-foreground">{m.title}</p>}
                  {m.caption && <p className="line-clamp-2 text-xs text-muted-foreground">{m.caption}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
