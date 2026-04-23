import Link from "next/link"
import { getMembers } from "@/lib/queries"
import { MemberAvatar } from "@/components/member-avatar"

export const metadata = {
  title: "Team",
  description: "The researchers, engineers, and students that make up BlueDot.",
}

export default async function TeamPage() {
  const members = await getMembers({ activeOnly: true })

  // Group by role
  const groups = new Map<string, typeof members>()
  const ROLE_ORDER = [
    "Principal Investigator",
    "Postdoc",
    "Research Engineer",
    "PhD Student",
    "Masters Student",
    "Visiting Researcher",
    "Collaborator",
    "Alumni",
  ]
  for (const m of members) {
    const key = m.role || "Team"
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(m)
  }
  const sortedRoles = Array.from(groups.keys()).sort((a, b) => {
    const ai = ROLE_ORDER.indexOf(a)
    const bi = ROLE_ORDER.indexOf(b)
    if (ai === -1 && bi === -1) return a.localeCompare(b)
    if (ai === -1) return 1
    if (bi === -1) return -1
    return ai - bi
  })

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">The team</p>
        <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
          The people behind BlueDot.
        </h1>
        <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          We&apos;re a distributed collective of researchers and engineers. Each of us brings a different lens —
          physical sciences, social science, design, software — to the questions we work on.
        </p>
      </header>

      <div className="mt-16 flex flex-col gap-16">
        {sortedRoles.map((role) => {
          const group = groups.get(role)!
          return (
            <section key={role}>
              <div className="mb-6 flex items-baseline justify-between border-b border-border/60 pb-3">
                <h2 className="font-serif text-2xl tracking-tight">{role}</h2>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {group.length} {group.length === 1 ? "member" : "members"}
                </span>
              </div>
              <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((m) => (
                  <li key={m.id}>
                    <Link href={`/team/${m.slug}`} className="group flex gap-4">
                      <MemberAvatar member={m} className="h-20 w-20 shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate font-serif text-xl leading-tight tracking-tight group-hover:text-accent">
                          {m.full_name}
                        </p>
                        {m.title && <p className="mt-1 text-sm text-muted-foreground">{m.title}</p>}
                        {m.interests && m.interests.length > 0 && (
                          <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                            {m.interests.slice(0, 3).join(" · ")}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        {members.length === 0 && (
          <p className="text-sm text-muted-foreground">No team members yet.</p>
        )}
      </div>
    </div>
  )
}
