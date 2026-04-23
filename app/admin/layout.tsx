import type { ReactNode } from "react"
import { AdminShell } from "@/components/admin/admin-shell"
import { getBranding } from "@/lib/queries"
import { requireAdmin } from "@/lib/auth"

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin()
  const branding = await getBranding()

  return (
    <AdminShell
      userEmail={session.user.email || "admin"}
      brandName={branding.site_name}
      logoUrl={branding.logo_url}
    >
      {children}
    </AdminShell>
  )
}
