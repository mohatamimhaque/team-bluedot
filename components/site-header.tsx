import { getBranding, getNav } from "@/lib/queries"
import { SiteHeaderClient } from "./site-header-client"

export async function SiteHeader() {
  const [branding, nav] = await Promise.all([getBranding(), getNav({ visibleOnly: true })])
  return <SiteHeaderClient brandName={branding.site_name} logoUrl={branding.logo_url} nav={nav} />
}
