import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MemberForm } from "@/components/admin/member-form"
import { MemberAccountCard } from "@/components/admin/member-account-card"
import { updateMember } from "../actions"
import {
  createMemberAccount,
  resetMemberPassword,
  removeMemberAccount,
  saveMemberEditableFields,
} from "../account-actions"
import { isAdminClientConfigured } from "@/lib/supabase/admin"
import type { Member } from "@/lib/types"

type Params = Promise<{ id: string }>

export const metadata = { title: "Edit member — Admin" }

function normalizeEditable(raw: unknown): { mode: "inherit" | "custom"; custom: string[] } {
  if (raw === null || raw === undefined) return { mode: "inherit", custom: [] }
  if (Array.isArray(raw)) {
    return { mode: "custom", custom: raw.filter((x) => typeof x === "string") as string[] }
  }
  if (typeof raw === "object" && Array.isArray((raw as { allowed?: unknown }).allowed)) {
    return {
      mode: "custom",
      custom: ((raw as { allowed: unknown[] }).allowed ?? []).filter(
        (x: unknown) => typeof x === "string",
      ) as string[],
    }
  }
  return { mode: "inherit", custom: [] }
}

export default async function EditMemberPage({ params }: { params: Params }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from("members").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  const member = data as Member

  const formAction = updateMember.bind(null, member.id)
  const createAccAction = createMemberAccount.bind(null, member.id)
  const resetPwAction = resetMemberPassword.bind(null, member.id)
  const removeAccAction = removeMemberAccount.bind(null, member.id)
  const saveEditableAction = saveMemberEditableFields.bind(null, member.id)

  const { mode, custom } = normalizeEditable(member.editable_fields ?? null)
  const adminReady = isAdminClientConfigured()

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

      <MemberForm member={member} action={formAction} />

      {!adminReady && (
        <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          <strong>SUPABASE_SERVICE_ROLE_KEY is not set.</strong> Account creation and password reset are disabled until
          this environment variable is configured.
        </div>
      )}

      {adminReady && (
        <MemberAccountCard
          memberId={member.id}
          memberEmail={member.email}
          userId={member.user_id ?? null}
          mustChangePassword={Boolean(member.must_change_password)}
          editableFieldsMode={mode}
          editableFieldsCustom={custom}
          createAccount={createAccAction}
          resetPassword={resetPwAction}
          removeAccount={removeAccAction}
          saveEditableFields={saveEditableAction}
        />
      )}
    </div>
  )
}
