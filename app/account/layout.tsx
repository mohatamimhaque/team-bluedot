import type { ReactNode } from "react"
import { requireMember } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { getBranding } from "@/lib/queries"
import { AccountShell } from "@/components/account/account-shell"
import type { Member } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const session = await requireMember()
  const supabase = await createClient()
  const { data } = await supabase.from("members").select("*").eq("id", session.memberId).maybeSingle()
  const member = (data ?? null) as Member | null
  const branding = await getBranding()

  return (
    <AccountShell
      brandName={branding.site_name}
      logoUrl={branding.logo_url}
      email={session.user.email}
      memberName={member?.full_name ?? session.user.email}
      photoUrl={member?.photo_url ?? null}
      memberSlug={member?.slug ?? null}
      mustChangePassword={session.mustChangePassword}
    >
      {children}
    </AccountShell>
  )
}
