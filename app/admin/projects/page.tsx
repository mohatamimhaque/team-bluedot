import Link from "next/link"
import { Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { AdminDeleteButton } from "@/components/admin/admin-delete-button"
import { deleteProject } from "./actions"
import type { Project } from "@/lib/types"

export const metadata = { title: "Projects — Admin" }

export default async function AdminProjectsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from("projects").select("*").order("sort_order", { ascending: true })
  const projects = (data ?? []) as Project[]

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Content"
        title="Projects"
        description="Manage research projects and link them to team members."
        action={
          <Button asChild>
            <Link href="/admin/projects/new">
              <Plus className="mr-1 h-4 w-4" /> New project
            </Link>
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
        {projects.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No projects yet.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {projects.map((p) => (
              <li key={p.id} className="flex items-center gap-4 p-4 hover:bg-secondary/40">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/projects/${p.id}`} className="truncate font-medium hover:text-accent">
                      {p.title}
                    </Link>
                    <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {p.status}
                    </span>
                  </div>
                  {p.summary && <p className="truncate text-xs text-muted-foreground">{p.summary}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" size="sm" className="bg-transparent">
                    <Link href={`/admin/projects/${p.id}`}>Edit</Link>
                  </Button>
                  <AdminDeleteButton
                    label={p.title}
                    description="This will remove the project and its member associations."
                    id={p.id}
                    action={deleteProject}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
