import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MemberForm } from "@/components/admin/member-form"
import { updateMember } from "../actions"
import type { Member } from "@/lib/types"

type Params = Promise<{ id: string }>

export const metadata = { title: "Edit member — Admin" }

export default async function EditMemberPage({ params }: { params: Params }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from("members").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  const member = data as Member

  const action = updateMember.bind(null, member.id)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/members"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to members
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">{member.full_name}</h1>
      </div>
      <MemberForm member={member} action={action} />
    </div>
  )
}
