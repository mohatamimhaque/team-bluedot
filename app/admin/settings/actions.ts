"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function saveHero(formData: FormData) {
  const supabase = await createClient()
  const value = {
    title: (formData.get("title") as string) || "BlueDot",
    tagline: (formData.get("tagline") as string) || "",
    subtitle: (formData.get("subtitle") as string) || "",
    cta_primary: {
      label: (formData.get("cta_primary_label") as string) || "Meet the team",
      href: (formData.get("cta_primary_href") as string) || "/team",
    },
    cta_secondary: {
      label: (formData.get("cta_secondary_label") as string) || "See our work",
      href: (formData.get("cta_secondary_href") as string) || "/projects",
    },
  }
  await supabase.from("site_settings").upsert({ key: "hero", value })
  revalidatePath("/")
  revalidatePath("/admin/settings")
}

export async function saveAbout(formData: FormData) {
  const supabase = await createClient()
  const value = {
    headline: (formData.get("headline") as string) || "",
    body: (formData.get("body") as string) || "",
    values: [],
  }
  // Preserve existing values array
  const { data: existing } = await supabase.from("site_settings").select("value").eq("key", "about").maybeSingle()
  if (existing?.value?.values) value.values = existing.value.values
  await supabase.from("site_settings").upsert({ key: "about", value })
  revalidatePath("/")
  revalidatePath("/about")
  revalidatePath("/admin/settings")
}

export async function saveContact(formData: FormData) {
  const supabase = await createClient()
  const value = {
    email: (formData.get("email") as string) || "",
    location: (formData.get("location") as string) || "",
    social: {
      github: (formData.get("github") as string) || "",
      scholar: (formData.get("scholar") as string) || "",
      linkedin: (formData.get("linkedin") as string) || "",
    },
  }
  await supabase.from("site_settings").upsert({ key: "contact", value })
  revalidatePath("/")
  revalidatePath("/about")
  revalidatePath("/admin/settings")
}
