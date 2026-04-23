import Link from "next/link"
import { Plus, Pencil, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AdminDeleteButton } from "@/components/admin/admin-delete-button"
import { RowVisibilityToggle } from "@/components/admin/row-visibility-toggle"
import { getNewsLinks, getFeatures } from "@/lib/queries"
import { formatShortDate } from "@/lib/format"
import { deleteNewsLink, setNewsLinkVisibility } from "./actions"

export const metadata = { title: "News links — Admin" }

export default async function AdminNewsLinksPage() {
  const [links, features] = await Promise.all([getNewsLinks(), getFeatures()])

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Content</p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">News links</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            External articles, press mentions, and media features. Toggle each link on or off, or hide
            the entire section from{" "}
            <Link href="/admin/settings" className="underline underline-offset-4 hover:text-accent">
              Settings → Features
            </Link>
            .
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/news-links/new">
            <Plus className="mr-1 h-4 w-4" /> Add link
          </Link>
        </Button>
      </header>

      {!features.news_links_enabled && (
        <div className="rounded-md border border-accent/40 bg-accent/10 p-4 text-sm">
          <p className="font-medium">This section is currently hidden on the public site.</p>
          <p className="mt-1 text-muted-foreground">
            Links below will not appear on /news until you enable the feature in Settings.
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-secondary/40 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Published</th>
              <th className="px-4 py-3 font-medium">Visibility</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {links.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  No links yet. Add your first press mention.
                </td>
              </tr>
            )}
            {links.map((l) => (
              <tr key={l.id} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/news-links/${l.id}`}
                    className="font-medium text-foreground hover:text-accent"
                  >
                    {l.title}
                  </Link>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex max-w-[380px] items-center gap-1 truncate hover:text-accent"
                    >
                      {l.url}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{l.source ?? "—"}</td>
                <td className="px-4 py-3 tabular-nums text-muted-foreground">
                  {formatShortDate(l.published_on)}
                </td>
                <td className="px-4 py-3">
                  <RowVisibilityToggle
                    id={l.id}
                    initial={l.is_visible}
                    action={setNewsLinkVisibility}
                    srLabel={`Toggle visibility for ${l.title}`}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <Button asChild variant="outline" size="sm" className="bg-transparent">
                      <Link href={`/admin/news-links/${l.id}`}>
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="sr-only">Edit</span>
                      </Link>
                    </Button>
                    <AdminDeleteButton id={l.id} label="this link" action={deleteNewsLink} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
