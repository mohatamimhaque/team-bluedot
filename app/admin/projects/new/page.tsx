import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { ProjectForm } from "@/components/admin/project-form"
import { createProject } from "../actions"

export const metadata = { title: "New project — Admin" }

export default async function NewProjectPage() {
  const supabase = await createClient()
  const { data: members } = await supabase
    .from("members")
    .select("id, full_name, role")
    .order("sort_order", { ascending: true })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to projects
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">New project</h1>
      </div>
      <ProjectForm action={createProject} allMembers={members ?? []} />
    </div>
  )
}
