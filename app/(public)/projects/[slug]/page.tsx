import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowUpRight, Github, FileText, Globe, PlayCircle } from "lucide-react"
import { MemberAvatar } from "@/components/member-avatar"
import { Markdown } from "@/components/markdown"
import { Reveal } from "@/components/motion/reveal"
import { GithubReadme } from "@/components/github-readme"
import { getProjectBySlug } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { formatShortDate } from "@/lib/format"
import { Suspense } from "react"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return { title: "Project not found" }
  return { title: project.title, description: project.summary ?? undefined }
}

export default async function ProjectPage({ params }: { params: Params }) {
  await guardPage("projects")
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()

  return (
    <article className="container-page max-w-4xl py-12 md:py-16">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to projects
      </Link>

      <Reveal>
        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="glass inline-flex items-center gap-1.5 rounded-full border border-glass-border px-2.5 py-1 font-mono uppercase tracking-widest">
              <span className="size-1.5 rounded-full bg-[color:var(--neon)]" />
              {project.status}
            </span>
            {project.started_on && <span>Started {formatShortDate(project.started_on)}</span>}
            {project.ended_on && <span>· Ended {formatShortDate(project.ended_on)}</span>}
          </div>
          <h1 className="mt-4 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">{project.title}</h1>
          {project.summary && (
            <p className="mt-5 max-w-3xl text-pretty text-lg leading-relaxed text-muted-foreground">
              {project.summary}
            </p>
          )}
        </header>
      </Reveal>

      {project.cover_url && (
        <Reveal>
          <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-glass-border bg-secondary">
            <Image
              src={project.cover_url}
              alt=""
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 900px"
            />
          </div>
        </Reveal>
      )}

      {project.links && Object.values(project.links).some(Boolean) && (
        <div className="mt-8 flex flex-wrap gap-2">
          {project.links.github && (
            <LinkChip href={project.links.github} icon={<Github className="size-3.5" />} label="Code" />
          )}
          {project.links.paper && (
            <LinkChip href={project.links.paper} icon={<FileText className="size-3.5" />} label="Paper" />
          )}
          {project.links.site && (
            <LinkChip href={project.links.site} icon={<Globe className="size-3.5" />} label="Site" />
          )}
          {project.links.demo && (
            <LinkChip href={project.links.demo} icon={<PlayCircle className="size-3.5" />} label="Demo" />
          )}
        </div>
      )}

      {project.description && (
        <Reveal>
          <section className="mt-10 max-w-3xl">
            <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              About
            </h2>
            <Markdown source={project.description} />
          </section>
        </Reveal>
      )}

      {project.links?.github && (
        <Suspense
          fallback={
            <div className="mt-12 h-40 animate-pulse rounded-2xl border border-glass-border bg-secondary/30" />
          }
        >
          <GithubReadme url={project.links.github} />
        </Suspense>
      )}

      {project.tags && project.tags.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Topics
          </h2>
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
          <h2 className="mb-5 border-b border-glass-border pb-3 font-serif text-2xl tracking-tight">
            Team on this project
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {project.members.filter(Boolean).map((m) => (
              <li key={m.id}>
                <Link href={`/team/${m.slug}`} className="group flex items-center gap-3">
                  <MemberAvatar member={m} className="h-14 w-14 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium group-hover:text-primary">{m.full_name}</p>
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
      className="glass inline-flex items-center gap-1.5 rounded-full border border-glass-border px-3 py-1.5 text-sm hover:text-primary"
    >
      {icon} {label}
      <ArrowUpRight className="size-3" />
    </a>
  )
}
