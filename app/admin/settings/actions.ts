"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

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
  // Preserve any existing `values` array from the current record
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
      scholar: String(formData.get("scholar") ?? ""),
      linkedin: String(formData.get("linkedin") ?? ""),
    },
  }
  const { error } = await supabase.from("site_settings").upsert({ key: "contact", value })
  if (error) throw new Error(error.message)
  revalidatePath("/")
  revalidatePath("/about")
  revalidatePath("/admin/settings")
}
