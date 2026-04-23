import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"

async function resolvePath(next: string | null) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { path: "/auth/login", status: 401 as const }

  const [{ data: roleRow }, { data: member }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle(),
    supabase.from("members").select("id, must_change_password").eq("user_id", user.id).maybeSingle(),
  ])
  const role = roleRow?.role === "admin" ? "admin" : "member"

  if (role === "admin") {
    const path = next && next.startsWith("/") ? next : "/admin"
    return { path, status: 200 as const }
  }
  if (member?.must_change_password) {
    return { path: "/account/password?forced=1", status: 200 as const }
  }
  const path = next && next.startsWith("/account") ? next : "/account"
  return { path, status: 200 as const }
}

export async function GET(req: NextRequest) {
  const next = req.nextUrl.searchParams.get("next")
  const { path } = await resolvePath(next)
  return NextResponse.redirect(new URL(path, req.nextUrl.origin))
}

/**
 * Called from the login form right after a successful sign-in.
 * Decides where to land the user based on their role.
 *  - admin  → /admin
 *  - member → /account (or /account/password if they must change it)
 */
export async function POST(req: Request) {
  const { next } = (await req.json().catch(() => ({}))) as { next?: string | null }
  const { path, status } = await resolvePath(next ?? null)
  return NextResponse.json({ path }, { status })
}
