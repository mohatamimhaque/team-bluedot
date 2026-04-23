import Link from "next/link"
import { TOGGLEABLE_FEATURES, TOGGLEABLE_PAGES, type PageKey, isPageEnabled } from "@/lib/features"
import type { FeaturesSettings } from "@/lib/types"
import { FeatureToggle } from "./feature-toggle"

export function FeaturesGrid({ features }: { features: FeaturesSettings }) {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <div>
          <h3 className="font-serif text-lg tracking-tight">Pages</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Turn entire public pages on or off. Disabled pages are hidden from the nav and return 404 if visited
            directly.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {TOGGLEABLE_PAGES.map((p) => {
            const enabled = isPageEnabled(features, p.key as PageKey)
            return (
              <div key={p.key} className="flex flex-col gap-2">
                <FeatureToggle
                  scope="page"
                  flagKey={p.key}
                  enabled={enabled}
                  label={p.label}
                  description={p.description}
                />
                <Link
                  href={p.path}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-1 text-xs text-muted-foreground underline-offset-4 hover:text-accent hover:underline"
                >
                  View {p.path}
                </Link>
              </div>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="font-serif text-lg tracking-tight">Feature blocks</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Toggle optional sections and widgets without disabling an entire page.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {TOGGLEABLE_FEATURES.map((f) => {
            const enabled = (features as Record<string, unknown>)[f.key] !== false
            return (
              <div key={f.key} className="flex flex-col gap-2">
                <FeatureToggle
                  scope="feature"
                  flagKey={f.key}
                  enabled={enabled}
                  label={f.label}
                  description={f.description}
                />
                {f.manageHref && (
                  <Link
                    href={f.manageHref}
                    className="ml-1 text-xs text-muted-foreground underline-offset-4 hover:text-accent hover:underline"
                  >
                    Manage items
                  </Link>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
