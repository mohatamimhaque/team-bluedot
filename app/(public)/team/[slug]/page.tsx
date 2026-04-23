import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Mail } from "lucide-react"
import { MemberAvatar } from "@/components/member-avatar"
import { ProjectCard } from "@/components/project-card"
import { SocialIcons } from "@/components/social-links"
import { Markdown } from "@/components/markdown"
import { Reveal } from "@/components/motion/reveal"
import { getMemberBySlug, getProjectMembersForMember } from "@/lib/queries"
import { guardPage } from "@/lib/features"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
  const member = await getMemberBySlug(slug)
  if (!member || !member.is_public) return { title: "Member not found" }
  return {
    title: member.full_name,
    description: member.bio ?? `${member.full_name} — ${member.role} at Team BlueDot.`,
  }
}

export default async function MemberPage({ params }: { params: Params }) {
  await guardPage("team")
  const { slug } = await params
  const member = await getMemberBySlug(slug)
  if (!member || !member.is_public) notFound()

  const projects = await getProjectMembersForMember(member.id)

  return (
    <div className="container-page max-w-4xl py-12 md:py-16">
      <Link
        href="/team"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to team
      </Link>

      <Reveal>
        <header className="mt-10 grid gap-8 md:grid-cols-[220px_1fr] md:gap-12">
          <div className="group">
            <MemberAvatar member={member} className="h-40 w-40 md:h-[220px] md:w-[220px]" />
          </div>
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">
              {member.role}
            </p>
            <h1 className="mt-1 font-serif text-4xl leading-tight tracking-tight md:text-5xl">{member.full_name}</h1>
            {member.title && <p className="mt-2 text-base text-muted-foreground">{member.title}</p>}
            {member.affiliation && <p className="text-sm text-muted-foreground">{member.affiliation}</p>}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {member.email && (
                <a
                  href={`mailto:${member.email}`}
                  className="glass inline-flex items-center gap-1.5 rounded-full border border-glass-border px-3 py-1.5 text-sm hover:text-primary"
                >
                  <Mail className="size-3.5" /> {member.email}
                </a>
              )}
              <SocialIcons social={member.social} />
            </div>
          </div>
        </header>
      </Reveal>

      {member.description && (
        <Reveal>
          <section className="mt-12 max-w-3xl">
            <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              About
            </h2>
            <Markdown source={member.description} />
          </section>
        </Reveal>
      )}

      {!member.description && member.bio && (
        <Reveal>
          <section className="mt-12 max-w-3xl">
            <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              About
            </h2>
            <p className="whitespace-pre-line text-pretty text-base leading-relaxed text-foreground/90">
              {member.bio}
            </p>
          </section>
        </Reveal>
      )}

      <div className="mt-12 grid gap-10 md:grid-cols-2">
        {member.education && (
          <Reveal>
            <section className="glass rounded-2xl border border-glass-border p-6">
              <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Education
              </h2>
              <Markdown source={member.education} />
            </section>
          </Reveal>
        )}
        {member.extracurricular && (
          <Reveal>
            <section className="glass rounded-2xl border border-glass-border p-6">
              <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Extracurricular
              </h2>
              <Markdown source={member.extracurricular} />
            </section>
          </Reveal>
        )}
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {member.interests && member.interests.length > 0 && (
          <section>
            <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Interests
            </h2>
            <ul className="flex flex-wrap gap-2">
              {member.interests.map((i) => (
                <li key={i} className="rounded-full bg-secondary px-3 py-1 text-sm">
                  {i}
                </li>
              ))}
            </ul>
          </section>
        )}
        {member.skills && member.skills.length > 0 && (
          <section>
            <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Skills
            </h2>
            <ul className="flex flex-wrap gap-2">
              {member.skills.map((s) => (
                <li key={s} className="rounded-full border border-glass-border px-3 py-1 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {projects.length > 0 && (
        <section className="mt-16">
          <div className="mb-5 flex items-end justify-between border-b border-glass-border pb-3">
            <h2 className="font-serif text-2xl tracking-tight">Projects</h2>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {projects.length.toString().padStart(2, "0")} {projects.length === 1 ? "project" : "projects"}
            </span>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
