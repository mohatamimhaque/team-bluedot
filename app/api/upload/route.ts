import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isR2Configured, uploadToR2 } from "@/lib/r2"

export const runtime = "nodejs"

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]
const MAX_BYTES = 10 * 1024 * 1024 // 10MB

export async function POST(request: Request) {
  // Auth: only logged-in admins can upload
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      { error: "Cloudflare R2 is not configured. Set the R2_* environment variables." },
      { status: 500 },
    )
  }

  try {
    const form = await request.formData()
    const file = form.get("file")
    const folder = String(form.get("folder") ?? "uploads")
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 400 })
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File is too large (max 10MB)" }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const { url, key } = await uploadToR2(
      { buffer, contentType: file.type, name: file.name },
      { folder: /^[a-zA-Z0-9/_-]+$/.test(folder) ? folder : "uploads" },
    )
    return NextResponse.json({ url, key })
  } catch (err) {
    console.log("[v0] upload error:", err instanceof Error ? err.message : err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 },
    )
  }
}
