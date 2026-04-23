"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60)
}

function parseList(input: FormDataEntryValue | null): string[] {
  if (!input) return []
  return String(input)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

const SOCIAL_KEYS = [
  "github",
  "scholar",
  "linkedin",
  "twitter",
  "x",
  "facebook",
  "youtube",
  "telegram",
  "whatsapp",
  "website",
  "orcid",
] as const

function parseSocial(fd: FormData) {
  const out: Record<string, string> = {}
  for (const k of SOCIAL_KEYS) {
    const v = fd.get(`social_${k}`)
    if (v && String(v).trim()) out[k] = String(v).trim()
  }
  return out
}

function buildPayload(fd: FormData) {
  const full_name = String(fd.get("full_name") ?? "").trim()
  const slugRaw = String(fd.get("slug") ?? "").trim()
  const slug = slugRaw ? slugify(slugRaw) : slugify(full_name)
  if (!full_name) throw new Error("Name is required")
  if (!slug) throw new Error("Slug is required")
  return {
    slug,
    full_name,
    role: String(fd.get("role") ?? "Member").trim() || "Member",
    title: String(fd.get("title") ?? "").trim() || null,
    affiliation: String(fd.get("affiliation") ?? "").trim() || null,
    email: String(fd.get("email") ?? "").trim() || null,
    photo_url: String(fd.get("photo_url") ?? "").trim() || null,
    bio: String(fd.get("bio") ?? "").trim() || null,
    description: String(fd.get("description") ?? "").trim() || null,
    education: String(fd.get("education") ?? "").trim() || null,
    extracurricular: String(fd.get("extracurricular") ?? "").trim() || null,
    interests: parseList(fd.get("interests")),
    skills: parseList(fd.get("skills")),
    social: parseSocial(fd),
    is_active: fd.get("is_active") === "on",
    is_public: fd.get("is_public") === "on",
    sort_order: Number.parseInt(String(fd.get("sort_order") ?? "0"), 10) || 0,
  }
}

export async function createMember(fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("members").insert(payload)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/members")
  revalidatePath("/team")
  revalidatePath("/")
  redirect("/admin/members")
}

export async function updateMember(id: string, fd: FormData) {
  const payload = buildPayload(fd)
  const supabase = await createClient()
  const { error } = await supabase.from("members").update(payload).eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/members")
  revalidatePath(`/team/${payload.slug}`)
  revalidatePath("/team")
  revalidatePath("/")
  redirect("/admin/members")
}

export async function deleteMember(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("members").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/members")
  revalidatePath("/team")
  revalidatePath("/")
}
