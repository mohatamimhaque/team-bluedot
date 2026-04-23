import Link from "next/link"
import { getMembers } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { MemberAvatar } from "@/components/member-avatar"
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal"
import { SocialIcons } from "@/components/social-links"

export const metadata = {
  title: "Team",
  description: "The six students behind Team BlueDot — builders, researchers, and designers from Bangladesh.",
}

const ROLE_ORDER = [
  "Team Lead",
  "Co-Lead",
  "Engineer",
  "Researcher",
  "Designer",
  "Member",
  "Mentor",
  "Advisor",
  "Alumni",
]

export default async function TeamPage() {
  await guardPage("team")
  const members = await getMembers({ publicOnly: true, activeOnly: true })

  const groups = new Map<string, typeof members>()
  for (const m of members) {
    const key = m.role || "Member"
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
    <div className="container-page py-16 md:py-24">
      <Reveal>
        <header className="max-w-3xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">
            The team
          </p>
          <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
            The people behind <em className="italic">BlueDot</em>.
          </h1>
          <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            A small team with big dreams — six students currently studying in Bangladesh, each bringing a different
            lens: engineering, research, design, and science.
          </p>
        </header>
      </Reveal>

      <div className="mt-16 flex flex-col gap-16">
        {sortedRoles.map((role) => {
          const group = groups.get(role)!
          return (
            <section key={role}>
              <Reveal>
                <div className="mb-6 flex items-baseline justify-between border-b border-glass-border pb-3">
                  <h2 className="font-serif text-2xl tracking-tight">{role}</h2>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {group.length.toString().padStart(2, "0")} {group.length === 1 ? "member" : "members"}
                  </span>
                </div>
              </Reveal>
              <Stagger className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((m) => (
                  <StaggerItem key={m.id}>
                    <article className="group glass flex gap-4 rounded-2xl border border-glass-border p-5 transition-all hover:neon-ring">
                      <Link href={`/team/${m.slug}`} className="shrink-0">
                        <MemberAvatar member={m} className="h-20 w-20" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link href={`/team/${m.slug}`}>
                          <p className="truncate font-serif text-xl leading-tight tracking-tight group-hover:text-primary">
                            {m.full_name}
                          </p>
                        </Link>
                        {m.title && <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{m.title}</p>}
                        {m.interests && m.interests.length > 0 && (
                          <p className="mt-2 line-clamp-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            {m.interests.slice(0, 3).join(" · ")}
                          </p>
                        )}
                        <SocialIcons social={m.social} className="mt-3 gap-1.5" />
                      </div>
                    </article>
                  </StaggerItem>
                ))}
              </Stagger>
            </section>
          )
        })}
        {members.length === 0 && <p className="text-sm text-muted-foreground">No team members yet.</p>}
      </div>
    </div>
  )
}
