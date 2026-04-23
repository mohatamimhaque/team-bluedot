import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { Project } from "@/lib/types"
import { cn } from "@/lib/utils"

export function ProjectCard({ project, className }: { project: Project; className?: string }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card transition-colors hover:border-accent/60",
        className,
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-secondary">
        {project.cover_url ? (
          <Image
            src={project.cover_url || "/placeholder.svg"}
            alt=""
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <ProjectCoverFallback title={project.title} />
        )}
        <div className="absolute right-3 top-3 rounded-full border border-border/50 bg-background/80 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground backdrop-blur">
          {project.status}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-serif text-2xl leading-tight tracking-tight group-hover:text-accent">{project.title}</h3>
          <ArrowUpRight className="h-4 w-4 shrink-0 translate-y-1 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
        </div>
        {project.summary && (
          <p className="line-clamp-3 text-pretty text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
        )}
        {project.tags && project.tags.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {project.tags.slice(0, 4).map((t) => (
              <span
                key={t}
                className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}

function ProjectCoverFallback({ title }: { title: string }) {
  // Derive a subtle pattern seed from title
  const h = Array.from(title).reduce((a, c) => a + c.charCodeAt(0), 0) % 360
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background: `linear-gradient(135deg, oklch(0.28 0.06 ${(h + 250) % 360}), oklch(0.55 0.13 ${(h + 230) % 360}))`,
      }}
    >
      <span className="font-serif text-5xl italic text-background/70">{title}</span>
    </div>
  )
}
