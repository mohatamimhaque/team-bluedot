"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function toDateOrNull(input: string | null | undefined) {
  if (!input) return null
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString().slice(0, 10) // YYYY-MM-DD for `date` column
}

function buildPayload(fd: FormData) {
  const title = String(fd.get("title") ?? "").trim()
  const url = String(fd.get("url") ?? "").trim()
  if (!title) throw new Error("Title is required")
  if (!url) throw new Error("URL is required")
  try {
    // eslint-disable-next-line no-new
    new URL(url)
  } catch {
    throw new Error("URL must be a valid http(s) link")
  }
  return {
    title,
    url,
    source: String(fd.get("source") ?? "").trim() || null,
    description: String(fd.get("description") ?? "").trim() || null,
    published_on: toDateOrNull(String(fd.get("published_on") ?? "")),
    is_visible: fd.get("is_visible") === "on",
    sort_order: Number.parseInt(String(fd.get("sort_order") ?? "0"), 10) || 0,
  }
}

function bust() {
  revalidatePath("/admin/news-links")
  revalidatePath("/news")
  revalidatePath("/")
}

export async function createNewsLink(fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("news_links").insert(payload)
  if (error) throw new Error(error.message)
  bust()
  redirect("/admin/news-links")
}

export async function updateNewsLink(id: string, fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("news_links").update(payload).eq("id", id)
  if (error) throw new Error(error.message)
  bust()
  redirect("/admin/news-links")
}

export async function deleteNewsLink(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("news_links").delete().eq("id", id)
  if (error) throw new Error(error.message)
  bust()
}

/** Toggle a single link's visibility in place (used by the list row switch). */
export async function setNewsLinkVisibility(id: string, isVisible: boolean) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("news_links")
    .update({ is_visible: isVisible })
    .eq("id", id)
  if (error) throw new Error(error.message)
  bust()
}
