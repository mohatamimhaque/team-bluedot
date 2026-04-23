"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { normalizeAllowed } from "@/lib/permissions"
import { TOGGLEABLE_PAGES, TOGGLEABLE_FEATURES, type FeatureKey, type PageKey } from "@/lib/features"

export async function saveHero(formData: FormData) {
  const supabase = await createClient()
  const value = {
    title: String(formData.get("title") ?? "BlueDot"),
    tagline: String(formData.get("tagline") ?? ""),
    subtitle: String(formData.get("subtitle") ?? ""),
    cta_primary: {
      label: String(formData.get("cta_primary_label") ?? "Meet the team"),
      href: String(formData.get("cta_primary_href") ?? "/team"),
    },
    cta_secondary: {
      label: String(formData.get("cta_secondary_label") ?? "See our work"),
      href: String(formData.get("cta_secondary_href") ?? "/projects"),
    },
  }
  const { error } = await supabase.from("site_settings").upsert({ key: "hero", value })
  if (error) throw new Error(error.message)
  revalidatePath("/")
  revalidatePath("/admin/settings")
}

export async function saveAbout(formData: FormData) {
  const supabase = await createClient()
  const { data: existing } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "about")
    .maybeSingle()
  const existingValues =
    (existing?.value as { values?: unknown[] } | null | undefined)?.values ?? []

  const value: {
    headline: string
    body: string
    values: unknown[]
  } = {
    headline: String(formData.get("headline") ?? ""),
    body: String(formData.get("body") ?? ""),
    values: existingValues,
  }

  const { error } = await supabase.from("site_settings").upsert({ key: "about", value })
  if (error) throw new Error(error.message)
  revalidatePath("/")
  revalidatePath("/about")
  revalidatePath("/admin/settings")
}

export async function saveContact(formData: FormData) {
  const supabase = await createClient()
  const value = {
    email: String(formData.get("email") ?? ""),
    location: String(formData.get("location") ?? ""),
    social: {
      github: String(formData.get("github") ?? ""),
      linkedin: String(formData.get("linkedin") ?? ""),
      facebook: String(formData.get("facebook") ?? ""),
      youtube: String(formData.get("youtube") ?? ""),
      twitter: String(formData.get("twitter") ?? ""),
      scholar: String(formData.get("scholar") ?? ""),
      website: String(formData.get("website") ?? ""),
    },
  }
  const { error } = await supabase.from("site_settings").upsert({ key: "contact", value })
  if (error) throw new Error(error.message)
  revalidatePath("/")
  revalidatePath("/about")
  revalidatePath("/admin/settings")
}

export async function saveBranding(formData: FormData) {
  const supabase = await createClient()
  const value = {
    site_name: String(formData.get("site_name") ?? "BlueDot").trim() || "BlueDot",
    logo_url: String(formData.get("logo_url") ?? "").trim() || null,
    footer_tagline: String(formData.get("footer_tagline") ?? "").trim(),
  }
  const { error } = await supabase.from("site_settings").upsert({ key: "branding", value })
  if (error) throw new Error(error.message)
  revalidatePath("/", "layout")
  revalidatePath("/admin", "layout")
}

export async function saveNav(formData: FormData) {
  const supabase = await createClient()
  const labels = formData.getAll("nav_label").map((v) => String(v))
  const hrefs = formData.getAll("nav_href").map((v) => String(v))
  const visibles = formData.getAll("nav_visible").map((v) => String(v) === "1")
  const orders = formData.getAll("nav_sort_order").map((v) => Number(v))

  const items: Array<{ label: string; href: string; visible: boolean; sort_order: number }> = []
  const count = Math.max(labels.length, hrefs.length, visibles.length, orders.length)
  for (let i = 0; i < count; i++) {
    const label = (labels[i] ?? "").trim()
    const href = (hrefs[i] ?? "").trim()
    if (!label || !href) continue
    items.push({
      label,
      href,
      visible: visibles[i] !== false,
      sort_order: Number.isFinite(orders[i]) ? orders[i] : i + 1,
    })
  }

  const { error } = await supabase.from("site_settings").upsert({ key: "nav", value: { items } })
  if (error) throw new Error(error.message)
  revalidatePath("/", "layout")
  revalidatePath("/admin/settings")
}

export async function saveFeatures(formData: FormData) {
  const supabase = await createClient()

  const featureValues: Record<string, boolean> = {}
  for (const f of TOGGLEABLE_FEATURES) {
    featureValues[f.key] = formData.get(f.key) === "on"
  }

  const pageValues: Record<string, boolean> = {}
  for (const p of TOGGLEABLE_PAGES) {
    pageValues[p.key] = formData.get(`page_${p.key}`) === "on"
  }

  const value = {
    ...featureValues,
    pages: pageValues,
  }
  const { error } = await supabase.from("site_settings").upsert({ key: "features", value })
  if (error) throw new Error(error.message)

  revalidatePath("/", "layout")
  revalidatePath("/admin", "layout")
}

/**
 * Toggle a single flag without needing the whole form. Used by dashboard quick-toggles.
 * `scope` is either "feature" (top-level key) or "page" (nested under pages.*).
 */
export async function setFeatureFlag(formData: FormData) {
  const scope = String(formData.get("scope") ?? "")
  const key = String(formData.get("key") ?? "")
  const enabled = formData.get("enabled") === "1"
  if (!scope || !key) return

  const supabase = await createClient()
  const { data: row } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "features")
    .maybeSingle()
  const current = (row?.value as Record<string, unknown>) ?? {}

  if (scope === "feature") {
    const allowed = TOGGLEABLE_FEATURES.map((f) => f.key) as readonly string[]
    if (!allowed.includes(key)) return
    ;(current as Record<string, unknown>)[key as FeatureKey] = enabled
  } else if (scope === "page") {
    const allowed = TOGGLEABLE_PAGES.map((p) => p.key) as readonly string[]
    if (!allowed.includes(key)) return
    const pages = { ...((current.pages as Record<string, boolean>) ?? {}) }
    pages[key as PageKey] = enabled
    current.pages = pages
  } else {
    return
  }

  const { error } = await supabase.from("site_settings").upsert({ key: "features", value: current })
  if (error) throw new Error(error.message)

  revalidatePath("/", "layout")
  revalidatePath("/admin", "layout")
}

export async function saveMemberPermissions(formData: FormData) {
  const supabase = await createClient()
  const selected = formData.getAll("field").map(String)
  const allowed = normalizeAllowed(selected)
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "member_permissions", value: { allowed } })
  if (error) throw new Error(error.message)
  revalidatePath("/admin/settings")
  revalidatePath("/account/profile")
}

export async function saveAchievements(formData: FormData) {
  const supabase = await createClient()

  const titles = formData.getAll("item_title").map((v) => String(v))
  const details = formData.getAll("item_detail").map((v) => String(v))
  const years = formData.getAll("item_year").map((v) => String(v))

  const items: Array<{ title: string; detail: string; year: string }> = []
  const count = Math.max(titles.length, details.length, years.length)
  for (let i = 0; i < count; i++) {
    const title = (titles[i] ?? "").trim()
    const detail = (details[i] ?? "").trim()
    const year = (years[i] ?? "").trim()
    if (!title && !detail && !year) continue
    items.push({ title, detail, year })
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "achievements", value: { items } })
  if (error) throw new Error(error.message)
  revalidatePath("/")
  revalidatePath("/about")
  revalidatePath("/admin/settings")
}
