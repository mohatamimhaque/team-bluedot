import { requireMember } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { getMemberPermissions } from "@/lib/queries"
import { getEffectiveEditableFields, normalizeAllowed } from "@/lib/permissions"
import { ProfileForm } from "@/components/account/profile-form"
import { updateOwnProfile } from "../actions"
import type { Member } from "@/lib/types"

export const metadata = { title: "Edit profile" }
export const dynamic = "force-dynamic"

export default async function AccountProfilePage() {
  const session = await requireMember()
  const supabase = await createClient()
  const { data } = await supabase.from("members").select("*").eq("id", session.memberId).maybeSingle()
  const member = (data ?? null) as Member | null
  if (!member) {
    return (
      <div className="rounded-xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
        Your profile couldn&apos;t be loaded. Please contact an admin.
      </div>
    )
  }

  const globalAllowed = normalizeAllowed(await getMemberPermissions())
  const allowed = getEffectiveEditableFields(member as any, globalAllowed)

  return (
    <div className="flex flex-col gap-4">
      <header>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Account</p>
        <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">Edit your profile</h1>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          Only the fields you&apos;re allowed to edit are shown below. Changes publish to your public profile as soon as
          you save.
        </p>
      </header>

      <ProfileForm member={member} allowed={allowed} action={updateOwnProfile} />
    </div>
  )
}
