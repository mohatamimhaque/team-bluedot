import Link from "next/link"
import { ArrowRight, CheckCircle2, ExternalLink, KeyRound, Pencil } from "lucide-react"
import { requireMember } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { getMemberPermissions } from "@/lib/queries"
import { normalizeAllowed, getEffectiveEditableFields, FIELD_DEFS } from "@/lib/permissions"
import type { Member } from "@/lib/types"

export const metadata = { title: "Account" }
export const dynamic = "force-dynamic"

type PageProps = { searchParams: Promise<{ pw?: string }> }

export default async function AccountHome({ searchParams }: PageProps) {
  const session = await requireMember()
  const sp = await searchParams
  const supabase = await createClient()
  const { data } = await supabase.from("members").select("*").eq("id", session.memberId).maybeSingle()
  const member = (data ?? null) as Member | null

  const globalAllowed = normalizeAllowed(await getMemberPermissions())
  const allowed = member ? new Set(getEffectiveEditableFields(member as any, globalAllowed)) : new Set<string>()
  const allowedDefs = FIELD_DEFS.filter((f) => allowed.has(f.key))
  const allowedByGroup: Record<string, typeof FIELD_DEFS> = { Profile: [], About: [], Links: [] }
  for (const f of allowedDefs) allowedByGroup[f.group].push(f)

  return (
    <div className="flex flex-col gap-6">
      {sp?.pw === "updated" && (
        <div className="flex items-start gap-3 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm text-accent">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Your password was updated. You&apos;re good to go.</p>
        </div>
      )}

      <section>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Your account</p>
        <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">
          Welcome back, {member?.full_name?.split(" ")[0] ?? "friend"}.
        </h1>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          Edit your profile, update your photo, refresh your links. Changes appear on the public site right away.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Link
          href="/account/profile"
          className="group flex items-center justify-between rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-accent/50"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
              <Pencil className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium">Edit your profile</p>
              <p className="text-xs text-muted-foreground">
                {allowedDefs.length} field{allowedDefs.length === 1 ? "" : "s"} available to you
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>

        <Link
          href="/account/password"
          className="group flex items-center justify-between rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-accent/50"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium">Change your password</p>
              <p className="text-xs text-muted-foreground">
                {session.mustChangePassword ? "Required before editing" : "Any time you like"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
      </section>

      {member?.slug && (
        <section className="rounded-xl border border-border/60 bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Your public page</p>
              <p className="text-xs text-muted-foreground">/team/{member.slug}</p>
            </div>
            <Link
              href={`/team/${member.slug}`}
              className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
            >
              View live <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      )}

      <section className="rounded-xl border border-border/60 bg-card p-5">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">What you can edit</p>
        <p className="mt-1 text-sm text-muted-foreground">
          An admin has granted you access to the fields below. If you need to change something not listed here, contact
          your team lead.
        </p>
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {(Object.keys(allowedByGroup) as Array<keyof typeof allowedByGroup>).map((g) => (
            <div key={g}>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{g}</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {allowedByGroup[g].length === 0 ? (
                  <li className="text-xs text-muted-foreground">—</li>
                ) : (
                  allowedByGroup[g].map((f) => (
                    <li
                      key={f.key}
                      className="rounded-full border border-border/60 bg-background px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      {f.label}
                    </li>
                  ))
                )}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
