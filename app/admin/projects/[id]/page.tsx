import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ProjectForm } from "@/components/admin/project-form"
import { updateProject } from "../actions"
import type { Project } from "@/lib/types"

type Params = Promise<{ id: string }>

export const metadata = { title: "Edit project — Admin" }

export default async function EditProjectPage({ params }: { params: Params }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: project }, { data: members }, { data: links }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("members").select("id, full_name, role").order("sort_order", { ascending: true }),
    supabase.from("project_members").select("member_id").eq("project_id", id),
  ])

  if (!project) notFound()
  const action = updateProject.bind(null, id)
  const selected = (links ?? []).map((l) => l.member_id as string)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to projects
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">{(project as Project).title}</h1>
      </div>
      <ProjectForm project={project as Project} allMembers={members ?? []} selectedMemberIds={selected} action={action} />
    </div>
  )
}
