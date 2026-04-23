"use server"

import { revalidatePath } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { ALL_FIELD_KEYS, normalizeAllowed, type EditableFieldKey } from "@/lib/permissions"

function safeEmail(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim().toLowerCase()
  return s && /.+@.+\..+/.test(s) ? s : null
}

function requirePassword(v: FormDataEntryValue | null) {
  const s = String(v ?? "")
  if (s.length < 8) throw new Error("Password must be at least 8 characters")
  return s
}

/**
 * Create a real auth account for an existing member row.
 * - Uses service-role client so the user is confirmed immediately.
 * - Assigns role='member' in user_roles.
 * - Links members.user_id and flags must_change_password.
 */
export async function createMemberAccount(memberId: string, fd: FormData) {
  await requireAdmin()
  const email = safeEmail(fd.get("email"))
  const password = requirePassword(fd.get("password"))
  const mustChange = fd.get("must_change_password") === "on"
  if (!email) throw new Error("A valid email is required")

  const supabase = await createClient()
  const admin = createAdminClient()

  const { data: existing } = await supabase
    .from("members")
    .select("id, full_name, user_id")
    .eq("id", memberId)
    .maybeSingle()
  if (!existing) throw new Error("Member not found")
  if (existing.user_id) throw new Error("This member already has an account. Reset password instead.")

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: existing.full_name, member_id: memberId },
  })
  if (createErr || !created.user) {
    throw new Error(createErr?.message || "Could not create auth user")
  }

  const userId = created.user.id
  const { error: roleErr } = await admin
    .from("user_roles")
    .upsert({ user_id: userId, role: "member" }, { onConflict: "user_id" })
  if (roleErr) {
    await admin.auth.admin.deleteUser(userId).catch(() => {})
    throw new Error(roleErr.message)
  }

  const { error: linkErr } = await admin
    .from("members")
    .update({ user_id: userId, must_change_password: mustChange, email })
    .eq("id", memberId)
  if (linkErr) {
    await admin.auth.admin.deleteUser(userId).catch(() => {})
    throw new Error(linkErr.message)
  }

  revalidatePath(`/admin/members/${memberId}`)
}

/** Reset the linked account's password. */
export async function resetMemberPassword(memberId: string, fd: FormData) {
  await requireAdmin()
  const password = requirePassword(fd.get("password"))
  const mustChange = fd.get("must_change_password") === "on"

  const supabase = await createClient()
  const admin = createAdminClient()

  const { data: m } = await supabase.from("members").select("user_id").eq("id", memberId).maybeSingle()
  if (!m?.user_id) throw new Error("This member has no linked account")

  const { error } = await admin.auth.admin.updateUserById(m.user_id, { password })
  if (error) throw new Error(error.message)

  await admin.from("members").update({ must_change_password: mustChange }).eq("id", memberId)
  revalidatePath(`/admin/members/${memberId}`)
}

/** Delete the linked auth user. Keeps the member row intact. */
export async function removeMemberAccount(memberId: string) {
  await requireAdmin()
  const supabase = await createClient()
  const admin = createAdminClient()

  const { data: m } = await supabase.from("members").select("user_id").eq("id", memberId).maybeSingle()
  if (!m?.user_id) return
  await admin.auth.admin.deleteUser(m.user_id).catch(() => {})
  await admin
    .from("members")
    .update({ user_id: null, must_change_password: false })
    .eq("id", memberId)
  revalidatePath(`/admin/members/${memberId}`)
}

/**
 * Save per-member editable_fields override.
 * A null value means "inherit the global allowlist".
 */
export async function saveMemberEditableFields(memberId: string, fd: FormData) {
  await requireAdmin()
  const mode = String(fd.get("mode") ?? "inherit") // 'inherit' | 'custom'
  const selected = fd.getAll("field").map(String)
  const allowed = normalizeAllowed(selected)

  const supabase = await createClient()
  const value = mode === "custom" ? { allowed } : null
  const { error } = await supabase.from("members").update({ editable_fields: value }).eq("id", memberId)
  if (error) throw new Error(error.message)
  revalidatePath(`/admin/members/${memberId}`)
}

export const ADMIN_FIELD_KEYS = ALL_FIELD_KEYS as readonly EditableFieldKey[]
