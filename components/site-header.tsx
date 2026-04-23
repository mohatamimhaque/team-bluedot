import { getBranding, getNav, getFeatures } from "@/lib/queries"
import { TOGGLEABLE_PAGES, isPageEnabled } from "@/lib/features"
import { SiteHeaderClient } from "./site-header-client"

export async function SiteHeader() {
  const [branding, nav, features] = await Promise.all([
    getBranding(),
    getNav({ visibleOnly: true }),
    getFeatures(),
  ])

  // Hide nav links that point to disabled pages.
  const disabledPaths = new Set(
    TOGGLEABLE_PAGES.filter((p) => !isPageEnabled(features, p.key)).map((p) => p.path),
  )
  const visibleNav = nav.filter((item) => !disabledPaths.has(item.href))

  return (
    <SiteHeaderClient brandName={branding.site_name} logoUrl={branding.logo_url} nav={visibleNav} />
  )
}
