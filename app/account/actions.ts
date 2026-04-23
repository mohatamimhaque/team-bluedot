"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireMember } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin"
import { getMemberPermissions } from "@/lib/queries"
import {
  FIELD_DEFS,
  getEffectiveEditableFields,
  normalizeAllowed,
  type EditableFieldKey,
} from "@/lib/permissions"

function parseList(input: FormDataEntryValue | null): string[] {
  if (!input) return []
  return String(input)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/**
 * Save the signed-in member's profile — only the fields they are allowed to
 * edit, according to per-member override > global permissions.
 */
export async function updateOwnProfile(formData: FormData) {
  const session = await requireMember()
  const supabase = await createClient()

  const { data: member } = await supabase
    .from("members")
    .select("id, slug, social, editable_fields")
    .eq("id", session.memberId)
    .maybeSingle()
  if (!member) throw new Error("Profile not found")

  const globalAllowed = normalizeAllowed(await getMemberPermissions())
  const allowed = new Set(getEffectiveEditableFields(member as any, globalAllowed))

  const update: Record<string, unknown> = {}
  const socialPatch: Record<string, string | null> = {}
  let hasSocialUpdate = false

  for (const f of FIELD_DEFS) {
    if (!allowed.has(f.key)) continue
    const raw = formData.get(f.key)
    if (f.key.startsWith("social_")) {
      const k = f.key.replace(/^social_/, "")
      const v = String(raw ?? "").trim()
      socialPatch[k] = v || null
      hasSocialUpdate = true
      continue
    }
    if (f.kind === "list") {
      update[f.key] = parseList(raw)
    } else if (f.kind === "image") {
      const v = String(raw ?? "").trim()
      update[f.key] = v || null
    } else {
      const v = String(raw ?? "").trim()
      update[f.key] = v || null
    }
  }

  if (hasSocialUpdate) {
    const current = ((member as any).social ?? {}) as Record<string, string>
    const nextSocial: Record<string, string> = { ...current }
    for (const [k, v] of Object.entries(socialPatch)) {
      if (v === null) delete nextSocial[k]
      else nextSocial[k] = v
    }
    update.social = nextSocial
  }

  const { error } = await supabase.from("members").update(update).eq("id", session.memberId)
  if (error) throw new Error(error.message)

  revalidatePath("/account")
  revalidatePath("/account/profile")
  if ((member as any).slug) {
    revalidatePath(`/team/${(member as any).slug}`)
  }
  revalidatePath("/team")
  revalidatePath("/")
}

/**
 * Change the signed-in member's password.
 * Requires current password (verified via sign-in) and a new password (min 8).
 */
export async function changeOwnPassword(formData: FormData) {
  const session = await requireMember()
  const supabase = await createClient()

  const currentPassword = String(formData.get("current_password") ?? "")
  const newPassword = String(formData.get("new_password") ?? "")
  const confirmPassword = String(formData.get("confirm_password") ?? "")

  if (newPassword.length < 8) throw new Error("New password must be at least 8 characters")
  if (newPassword !== confirmPassword) throw new Error("New passwords do not match")

  // Re-authenticate with the current password as a proof-of-possession check.
  const { error: reauthErr } = await supabase.auth.signInWithPassword({
    email: session.user.email,
    password: currentPassword,
  })
  if (reauthErr) throw new Error("Current password is incorrect")

  const { error: updErr } = await supabase.auth.updateUser({ password: newPassword })
  if (updErr) throw new Error(updErr.message)

  if (isAdminClientConfigured()) {
    const admin = createAdminClient()
    await admin.from("members").update({ must_change_password: false }).eq("id", session.memberId)
  } else {
    await supabase.from("members").update({ must_change_password: false }).eq("id", session.memberId)
  }

  revalidatePath("/account")
  redirect("/account?pw=updated")
}
