import "server-only"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export type AppRole = "admin" | "member"

export type CurrentSession = {
  user: {
    id: string
    email: string
    last_sign_in_at: string | null
  }
  role: AppRole
  memberId: string | null
  mustChangePassword: boolean
}

export async function getCurrentSession(): Promise<CurrentSession | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  // Role from user_roles; default to 'member' if no row.
  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle()
  const role: AppRole = roleRow?.role === "admin" ? "admin" : "member"

  // Linked member (if any)
  const { data: memberRow } = await supabase
    .from("members")
    .select("id, must_change_password")
    .eq("user_id", user.id)
    .maybeSingle()

  return {
    user: {
      id: user.id,
      email: user.email ?? "",
      last_sign_in_at: user.last_sign_in_at ?? null,
    },
    role,
    memberId: memberRow?.id ?? null,
    mustChangePassword: Boolean(memberRow?.must_change_password),
  }
}

/** Require an authenticated admin. Redirects otherwise. */
export async function requireAdmin(): Promise<CurrentSession> {
  const session = await getCurrentSession()
  if (!session) redirect("/auth/login?next=/admin")
  if (session.role !== "admin") redirect("/account")
  return session
}

/** Require an authenticated member (linked to a members row). Redirects otherwise. */
export async function requireMember(): Promise<CurrentSession & { memberId: string }> {
  const session = await getCurrentSession()
  if (!session) redirect("/auth/login?next=/account")
  if (!session.memberId) {
    // Signed in but not linked to a member profile — send them to login with an error.
    redirect("/auth/login?error=no_profile")
  }
  return session as CurrentSession & { memberId: string }
}
