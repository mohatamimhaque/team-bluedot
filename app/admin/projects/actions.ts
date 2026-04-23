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
  return String(input).split(/[,\n]/).map((s) => s.trim()).filter(Boolean)
}

function parseLinks(fd: FormData) {
  const keys = ["github", "paper", "site", "demo"] as const
  const out: Record<string, string> = {}
  for (const k of keys) {
    const v = fd.get(`link_${k}`)
    if (v && String(v).trim()) out[k] = String(v).trim()
  }
  return out
}

function buildPayload(fd: FormData) {
  const title = String(fd.get("title") ?? "").trim()
  const slugRaw = String(fd.get("slug") ?? "").trim()
  const slug = slugRaw ? slugify(slugRaw) : slugify(title)
  if (!title) throw new Error("Title is required")
  if (!slug) throw new Error("Slug is required")
  return {
    slug,
    title,
    summary: String(fd.get("summary") ?? "").trim() || null,
    description: String(fd.get("description") ?? "").trim() || null,
    status: String(fd.get("status") ?? "active").trim() || "active",
    tags: parseList(fd.get("tags")),
    cover_url: String(fd.get("cover_url") ?? "").trim() || null,
    links: parseLinks(fd),
    started_on: String(fd.get("started_on") ?? "").trim() || null,
    ended_on: String(fd.get("ended_on") ?? "").trim() || null,
    sort_order: Number.parseInt(String(fd.get("sort_order") ?? "0"), 10) || 0,
    is_featured: String(fd.get("is_featured") ?? "") === "on",
  }
}

async function setMembers(projectId: string, memberIds: string[]) {
  const supabase = await createClient()
  await supabase.from("project_members").delete().eq("project_id", projectId)
  if (memberIds.length > 0) {
    await supabase
      .from("project_members")
      .insert(memberIds.map((member_id) => ({ project_id: projectId, member_id })))
  }
}

export async function createProject(fd: FormData) {
  const payload = buildPayload(fd)
  const memberIds = fd.getAll("member_ids").map((v) => String(v)).filter(Boolean)
  const supabase = await createClient()
  const { data, error } = await supabase.from("projects").insert(payload).select("id").single()
  if (error) throw new Error(error.message)
  if (data) await setMembers(data.id, memberIds)
  revalidatePath("/admin/projects")
  revalidatePath("/projects")
  revalidatePath("/")
  redirect("/admin/projects")
}

export async function updateProject(id: string, fd: FormData) {
  const payload = buildPayload(fd)
  const memberIds = fd.getAll("member_ids").map((v) => String(v)).filter(Boolean)
  const supabase = await createClient()
  const { error } = await supabase.from("projects").update(payload).eq("id", id)
  if (error) throw new Error(error.message)
  await setMembers(id, memberIds)
  revalidatePath("/admin/projects")
  revalidatePath(`/projects/${payload.slug}`)
  revalidatePath("/projects")
  revalidatePath("/")
  redirect("/admin/projects")
}

export async function deleteProject(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("projects").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/projects")
  revalidatePath("/projects")
  revalidatePath("/")
}
