import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowUpRight, Github, FileText, Globe } from "lucide-react"
import { MemberAvatar } from "@/components/member-avatar"
import { getProjectBySlug } from "@/lib/queries"
import { formatShortDate } from "@/lib/format"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return { title: "Project not found" }
  return { title: project.title, description: project.summary ?? undefined }
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()

  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-12 md:px-6 md:py-16">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to projects
      </Link>

      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full border border-border/70 bg-secondary/40 px-2.5 py-0.5 uppercase tracking-wider">
            {project.status}
          </span>
          {project.started_on && <span>Started {formatShortDate(project.started_on)}</span>}
          {project.ended_on && <span>· Ended {formatShortDate(project.ended_on)}</span>}
        </div>
        <h1 className="mt-4 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">{project.title}</h1>
        {project.summary && (
          <p className="mt-5 max-w-3xl text-pretty text-lg leading-relaxed text-muted-foreground">{project.summary}</p>
        )}
      </header>

      {project.cover_url && (
        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border/70 bg-secondary">
          <Image src={project.cover_url || "/placeholder.svg"} alt="" fill className="object-cover" priority sizes="(max-width: 768px) 100vw, 900px" />
        </div>
      )}

      {project.links && Object.keys(project.links).length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {project.links.github && (
            <LinkChip href={project.links.github} icon={<Github className="h-3.5 w-3.5" />} label="Code" />
          )}
          {project.links.paper && (
            <LinkChip href={project.links.paper} icon={<FileText className="h-3.5 w-3.5" />} label="Paper" />
          )}
          {project.links.site && (
            <LinkChip href={project.links.site} icon={<Globe className="h-3.5 w-3.5" />} label="Site" />
          )}
          {project.links.demo && (
            <LinkChip href={project.links.demo} icon={<ArrowUpRight className="h-3.5 w-3.5" />} label="Demo" />
          )}
        </div>
      )}

      {project.description && (
        <section className="mt-10 max-w-3xl">
          <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">About</h2>
          <p className="whitespace-pre-line text-pretty text-base leading-relaxed">{project.description}</p>
        </section>
      )}

      {project.tags && project.tags.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Topics</h2>
          <ul className="flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <li key={t} className="rounded-full bg-secondary px-3 py-1 text-sm">
                {t}
              </li>
            ))}
          </ul>
        </section>
      )}

      {project.members && project.members.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 border-b border-border/60 pb-3 font-serif text-2xl tracking-tight">Team on this project</h2>
          <ul className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {project.members.filter(Boolean).map((m) => (
              <li key={m.id}>
                <Link href={`/team/${m.slug}`} className="group flex items-center gap-3">
                  <MemberAvatar member={m} className="h-14 w-14 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium group-hover:text-accent">{m.full_name}</p>
                    <p className="truncate text-xs text-muted-foreground">{m.project_role ?? m.role}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

function LinkChip({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-secondary/40 px-3 py-1.5 text-sm hover:border-accent/60 hover:text-accent"
    >
      {icon} {label}
      <ArrowUpRight className="h-3 w-3" />
    </a>
  )
}
