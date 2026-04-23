import { getProjects } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { ProjectCard } from "@/components/project-card"
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal"

export const metadata = {
  title: "Projects",
  description: "Projects by Team BlueDot — open tools for agriculture, climate, and community.",
}

export default async function ProjectsPage() {
  await guardPage("projects")
  const projects = await getProjects()
  const featured = projects.filter((p) => p.is_featured)
  const rest = projects.filter((p) => !p.is_featured)
  const active = rest.filter((p) => p.status === "active")
  const completed = rest.filter((p) => p.status === "completed")
  const archived = rest.filter((p) => p.status !== "active" && p.status !== "completed")

  return (
    <div className="container-page py-16 md:py-24">
      <Reveal>
        <header className="max-w-3xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">
            Projects
          </p>
          <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
            Open, practical, and <em className="italic">shipped</em>.
          </h1>
          <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            From AI-assisted farming advisors to crop disease detectors and climate apps — we build things that can
            actually reach people. We publish the code whenever we can.
          </p>
        </header>
      </Reveal>

      {featured.length > 0 && <Section title="Featured" items={featured} />}
      <Section title="Active" items={active} />
      <Section title="Completed" items={completed} />
      {archived.length > 0 && <Section title="Archived" items={archived} />}
      {projects.length === 0 && <p className="mt-16 text-sm text-muted-foreground">No projects yet.</p>}
    </div>
  )
}

function Section({
  title,
  items,
}: {
  title: string
  items: Awaited<ReturnType<typeof getProjects>>
}) {
  if (items.length === 0) return null
  return (
    <section className="mt-16">
      <Reveal>
        <div className="mb-6 flex items-baseline justify-between border-b border-glass-border pb-3">
          <h2 className="font-serif text-2xl tracking-tight">{title}</h2>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {items.length.toString().padStart(2, "0")} {items.length === 1 ? "project" : "projects"}
          </span>
        </div>
      </Reveal>
      <Stagger className="grid gap-5 md:grid-cols-2">
        {items.map((p) => (
          <StaggerItem key={p.id}>
            <ProjectCard project={p} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
