"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "").slice(0, 60)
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
  const startsAt = toIso(String(fd.get("starts_at") ?? ""))
  if (!startsAt) throw new Error("Start date is required")
  const endsAt = toIso(String(fd.get("ends_at") ?? "")) || null
  return {
    slug,
    title,
    description: String(fd.get("description") ?? "").trim() || null,
    location: String(fd.get("location") ?? "").trim() || null,
    starts_at: startsAt,
    ends_at: endsAt,
    cover_url: String(fd.get("cover_url") ?? "").trim() || null,
    link_url: String(fd.get("link_url") ?? "").trim() || null,
    type: String(fd.get("type") ?? "meetup").trim() || "meetup",
    is_featured: fd.get("is_featured") === "on",
  }
}

export async function createEvent(fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("events").insert(payload)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/events")
  revalidatePath("/events")
  revalidatePath("/")
  redirect("/admin/events")
}

export async function updateEvent(id: string, fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("events").update(payload).eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/events")
  revalidatePath("/events")
  revalidatePath("/")
  redirect("/admin/events")
}

export async function deleteEvent(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("events").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/events")
  revalidatePath("/events")
  revalidatePath("/")
}
