import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { createMember } from "../actions"
import { MemberForm } from "@/components/admin/member-form"

export const metadata = { title: "New member — Admin" }

export default function NewMemberPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/members"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to members
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">New member</h1>
      </div>
      <MemberForm action={createMember} />
    </div>
  )
}
