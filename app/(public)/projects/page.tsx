import { getProjects } from "@/lib/queries"
import { ProjectCard } from "@/components/project-card"

export const metadata = {
  title: "Projects",
  description: "Ongoing and past research projects from the BlueDot team.",
}

export default async function ProjectsPage() {
  const projects = await getProjects()
  const active = projects.filter((p) => p.status === "active")
  const completed = projects.filter((p) => p.status === "completed")
  const archived = projects.filter((p) => p.status !== "active" && p.status !== "completed")

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Research</p>
        <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
          Open, rigorous, and <em className="font-serif italic">useful</em>.
        </h1>
        <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Our projects span earth observation, hydrology, air quality, and open scientific tooling. We publish code and
          data openly whenever possible.
        </p>
      </header>

      <Section title="Active" items={active} />
      <Section title="Completed" items={completed} />
      {archived.length > 0 && <Section title="Archived" items={archived} />}
      {projects.length === 0 && (
        <p className="mt-16 text-sm text-muted-foreground">No projects yet.</p>
      )}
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
      <div className="mb-6 flex items-baseline justify-between border-b border-border/60 pb-3">
        <h2 className="font-serif text-2xl tracking-tight">{title}</h2>
        <span className="text-xs tabular-nums text-muted-foreground">
          {items.length} {items.length === 1 ? "project" : "projects"}
        </span>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </section>
  )
}
