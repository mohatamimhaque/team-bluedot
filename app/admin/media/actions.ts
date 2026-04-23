"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function buildPayload(fd: FormData) {
  const image_url = String(fd.get("image_url") ?? "").trim()
  if (!image_url) throw new Error("Please upload or link an image.")
  return {
    title: String(fd.get("title") ?? "").trim() || null,
    caption: String(fd.get("caption") ?? "").trim() || null,
    image_url,
    category: String(fd.get("category") ?? "general").trim() || "general",
    taken_at: String(fd.get("taken_at") ?? "").trim() || null,
    sort_order: Number.parseInt(String(fd.get("sort_order") ?? "0"), 10) || 0,
  }
}

export async function createMediaItem(fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("media_items").insert(payload)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/media")
  revalidatePath("/media")
  redirect("/admin/media")
}

export async function updateMediaItem(id: string, fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("media_items").update(payload).eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/media")
  revalidatePath("/media")
  redirect("/admin/media")
}

export async function deleteMediaItem(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("media_items").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/media")
  revalidatePath("/media")
}
