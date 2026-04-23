import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Mail, Github, Linkedin, BookOpen, ExternalLink } from "lucide-react"
import { MemberAvatar } from "@/components/member-avatar"
import { ProjectCard } from "@/components/project-card"
import { getMemberBySlug, getProjectMembersForMember } from "@/lib/queries"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
  const member = await getMemberBySlug(slug)
  if (!member) return { title: "Member not found" }
  return {
    title: member.full_name,
    description: member.bio ?? `${member.full_name} — ${member.role} at BlueDot.`,
  }
}

export default async function MemberPage({ params }: { params: Params }) {
  const { slug } = await params
  const member = await getMemberBySlug(slug)
  if (!member) notFound()

  const projects = await getProjectMembersForMember(member.id)

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 md:px-6 md:py-16">
      <Link
        href="/team"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to team
      </Link>

      <header className="mt-10 grid gap-8 md:grid-cols-[220px_1fr] md:gap-12">
        <MemberAvatar member={member} className="h-40 w-40 md:h-[220px] md:w-[220px]" />
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">{member.role}</p>
          <h1 className="mt-1 font-serif text-4xl leading-tight tracking-tight md:text-5xl">{member.full_name}</h1>
          {member.title && <p className="mt-2 text-base text-muted-foreground">{member.title}</p>}
          {member.affiliation && <p className="text-sm text-muted-foreground">{member.affiliation}</p>}

          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            {member.email && (
              <a
                href={`mailto:${member.email}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-secondary/40 px-3 py-1.5 hover:border-accent/60 hover:text-accent"
              >
                <Mail className="h-3.5 w-3.5" /> {member.email}
              </a>
            )}
            {member.social?.github && (
              <SocialLink href={member.social.github} label="GitHub" icon={<Github className="h-3.5 w-3.5" />} />
            )}
            {member.social?.linkedin && (
              <SocialLink href={member.social.linkedin} label="LinkedIn" icon={<Linkedin className="h-3.5 w-3.5" />} />
            )}
            {member.social?.scholar && (
              <SocialLink href={member.social.scholar} label="Scholar" icon={<BookOpen className="h-3.5 w-3.5" />} />
            )}
            {member.social?.website && (
              <SocialLink href={member.social.website} label="Website" icon={<ExternalLink className="h-3.5 w-3.5" />} />
            )}
          </div>
        </div>
      </header>

      {member.bio && (
        <section className="mt-12 max-w-2xl">
          <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">About</h2>
          <p className="whitespace-pre-line text-pretty text-base leading-relaxed text-foreground">{member.bio}</p>
        </section>
      )}

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {member.interests && member.interests.length > 0 && (
          <section>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Interests</h2>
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
            <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Skills</h2>
            <ul className="flex flex-wrap gap-2">
              {member.skills.map((s) => (
                <li key={s} className="rounded-full border border-border/70 px-3 py-1 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {projects.length > 0 && (
        <section className="mt-16">
          <div className="mb-5 flex items-end justify-between border-b border-border/60 pb-3">
            <h2 className="font-serif text-2xl tracking-tight">Projects</h2>
            <span className="text-xs tabular-nums text-muted-foreground">
              {projects.length} {projects.length === 1 ? "project" : "projects"}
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

function SocialLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-secondary/40 px-3 py-1.5 hover:border-accent/60 hover:text-accent"
    >
      {icon} {label}
    </a>
  )
}
