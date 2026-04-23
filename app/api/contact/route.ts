import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const name = String(body?.name ?? "").trim()
    const email = String(body?.email ?? "").trim()
    const subject = body?.subject ? String(body.subject).trim() : null
    const message = String(body?.message ?? "").trim()

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
    }
    if (message.length > 5000) {
      return NextResponse.json({ error: "Message is too long" }, { status: 400 })
    }

    const supabase = await createClient()
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      subject,
      message,
    })
    if (error) {
      console.log("[v0] contact insert error:", error.message)
      return NextResponse.json({ error: "Could not save message" }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Unknown error" }, { status: 500 })
  }
}
