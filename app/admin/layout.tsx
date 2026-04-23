import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminShell } from "@/components/admin/admin-shell"
import { getBranding } from "@/lib/queries"

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login?next=/admin")

  const branding = await getBranding()

  return (
    <AdminShell
      userEmail={user.email ?? "admin"}
      brandName={branding.site_name}
      logoUrl={branding.logo_url}
    >
      {children}
    </AdminShell>
  )
}
