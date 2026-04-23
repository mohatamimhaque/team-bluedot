"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowUpRight, Github } from "lucide-react"
import type { Project } from "@/lib/types"
import { cn } from "@/lib/utils"

export function ProjectCard({ project, className }: { project: Project; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      whileHover={reduced ? undefined : { y: -3 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={cn("group relative", className)}
    >
      <Link
        href={`/projects/${project.slug}`}
        className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-glass-border glass transition-all hover:neon-ring"
      >
        <div className="relative aspect-[16/9] overflow-hidden">
          {project.cover_url ? (
            <Image
              src={project.cover_url}
              alt=""
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <ProjectCoverFallback title={project.title} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />
          <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-glass-border bg-background/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur">
            <span className="size-1.5 rounded-full bg-[color:var(--neon)]" />
            {project.status}
          </div>
          {project.links?.github && (
            <span className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full border border-glass-border bg-background/70 text-muted-foreground backdrop-blur">
              <Github className="size-4" />
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-serif text-2xl leading-tight tracking-tight transition-colors group-hover:text-primary">
              {project.title}
            </h3>
            <ArrowUpRight className="size-4 shrink-0 translate-y-1 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </div>
          {project.summary && (
            <p className="line-clamp-3 text-pretty text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
          )}
          {project.tags && project.tags.length > 0 && (
            <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
              {project.tags.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-glass-border bg-background/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  )
}

function ProjectCoverFallback({ title }: { title: string }) {
  const h = Array.from(title).reduce((a, c) => a + c.charCodeAt(0), 0) % 360
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(135deg, oklch(0.22 0.07 ${(h + 250) % 360}), oklch(0.5 0.15 ${(h + 210) % 360}))`,
      }}
    >
      <div className="grid-bg absolute inset-0 opacity-40" />
      <span className="relative font-serif text-5xl italic text-background/80 mix-blend-overlay">{title}</span>
    </div>
  )
}
