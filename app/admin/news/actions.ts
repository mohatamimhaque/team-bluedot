"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "").slice(0, 80)
}

function parseTags(v: FormDataEntryValue | null): string[] {
  if (!v) return []
  return String(v).split(/[,\n]/).map((s) => s.trim()).filter(Boolean)
}

function toIso(input: string | null | undefined) {
  if (!input) return null
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString()
}

function buildPayload(fd: FormData) {
  const title = String(fd.get("title") ?? "").trim()
  if (!title) throw new Error("Title is required")
  const slugRaw = String(fd.get("slug") ?? "").trim()
  const slug = slugRaw ? slugify(slugRaw) : slugify(title)
  return {
    slug,
    title,
    excerpt: String(fd.get("excerpt") ?? "").trim() || null,
    content: String(fd.get("content") ?? "").trim() || null,
    cover_url: String(fd.get("cover_url") ?? "").trim() || null,
    category: String(fd.get("category") ?? "announcement").trim() || "announcement",
    is_published: fd.get("is_published") === "on",
    published_at: toIso(String(fd.get("published_at") ?? "")) ?? new Date().toISOString(),
    tags: parseTags(fd.get("tags")),
  }
}

export async function createNewsPost(fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("news_posts").insert(payload)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/news")
  revalidatePath("/news")
  revalidatePath("/")
  redirect("/admin/news")
}

export async function updateNewsPost(id: string, fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("news_posts").update(payload).eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/news")
  revalidatePath(`/news/${payload.slug}`)
  revalidatePath("/news")
  revalidatePath("/")
  redirect("/admin/news")
}

export async function deleteNewsPost(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("news_posts").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/news")
  revalidatePath("/news")
  revalidatePath("/")
}
