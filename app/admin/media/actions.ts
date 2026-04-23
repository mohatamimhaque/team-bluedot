"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function buildPayload(fd: FormData) {
  const media_type = String(fd.get("media_type") ?? "image").trim() || "image"
  const image_url = String(fd.get("image_url") ?? "").trim()
  const video_url = String(fd.get("video_url") ?? "").trim() || null

  if (media_type === "video") {
    if (!video_url) throw new Error("Please provide a video URL.")
  } else {
    if (!image_url) throw new Error("Please upload or link an image.")
  }

  return {
    title: String(fd.get("title") ?? "").trim() || null,
    caption: String(fd.get("caption") ?? "").trim() || null,
    image_url: image_url || "/placeholder.svg",
    video_url,
    media_type,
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
