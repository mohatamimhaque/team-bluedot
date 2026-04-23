import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

/**
 * Called from the login form right after a successful sign-in.
 * Decides where to land the user based on their role.
 *  - admin  → /admin
 *  - member → /account (or /account/password if they must change it)
 *  - anyone else → /account (no privileges, still fine)
 */
export async function POST(req: Request) {
  const { next } = (await req.json().catch(() => ({}))) as { next?: string | null }
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ path: "/auth/login" }, { status: 401 })
  }

  const [{ data: roleRow }, { data: member }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle(),
    supabase.from("members").select("id, must_change_password").eq("user_id", user.id).maybeSingle(),
  ])

  const role = roleRow?.role === "admin" ? "admin" : "member"

  if (role === "admin") {
    const dest = next && next.startsWith("/") ? next : "/admin"
    return NextResponse.json({ path: dest })
  }

  // members
  if (member?.must_change_password) {
    return NextResponse.json({ path: "/account/password?forced=1" })
  }
  const dest =
    next && next.startsWith("/account") ? next : next && next.startsWith("/admin") ? "/account" : "/account"
  return NextResponse.json({ path: dest })
}
