import Link from "next/link"
import { Plus, Pencil } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { AdminDeleteButton } from "@/components/admin/admin-delete-button"
import { deleteNewsPost } from "./actions"
import { formatShortDate } from "@/lib/format"

export const metadata = { title: "News — Admin" }

export default async function AdminNewsListPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("news_posts")
    .select("id, title, slug, category, is_published, published_at, tags")
    .order("published_at", { ascending: false })

  const posts = data ?? []

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Content</p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">News</h1>
          <p className="mt-2 text-sm text-muted-foreground">Announcements, releases, and updates.</p>
        </div>
        <Button asChild>
          <Link href="/admin/news/new">
            <Plus className="mr-1 h-4 w-4" /> New post
          </Link>
        </Button>
      </header>

      <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-secondary/40 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Published</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  No posts yet.
                </td>
              </tr>
            )}
            {posts.map((p) => (
              <tr key={p.id} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/admin/news/${p.id}`} className="font-medium text-foreground hover:text-accent">
                    {p.title}
                  </Link>
                  <div className="text-xs text-muted-foreground">/{p.slug}</div>
                </td>
                <td className="px-4 py-3 text-xs capitalize text-muted-foreground">{p.category ?? "announcement"}</td>
                <td className="px-4 py-3 tabular-nums text-muted-foreground">{formatShortDate(p.published_at)}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      p.is_published
                        ? "inline-flex items-center rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent"
                        : "inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                    }
                  >
                    {p.is_published ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <Button asChild variant="outline" size="sm" className="bg-transparent">
                      <Link href={`/admin/news/${p.id}`}>
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="sr-only">Edit</span>
                      </Link>
                    </Button>
                    <AdminDeleteButton id={p.id} label="this post" action={deleteNewsPost} />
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
