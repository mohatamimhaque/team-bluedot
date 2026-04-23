import { createClient } from "@/lib/supabase/server"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { AchievementsEditor } from "@/components/admin/achievements-editor"
import { NavEditor } from "@/components/admin/nav-editor"
import { ImageUpload } from "@/components/admin/image-upload"
import { PermissionsEditor } from "@/components/admin/permissions-editor"
import {
  saveHero,
  saveAbout,
  saveContact,
  saveAchievements,
  saveBranding,
  saveNav,
  saveMemberPermissions,
  saveFeatures,
} from "./actions"
import { getBranding, getNav, getMemberPermissions, getFeatures } from "@/lib/queries"

export const metadata = { title: "Site settings — Admin" }

type HeroValue = {
  title?: string
  tagline?: string
  subtitle?: string
  cta_primary?: { label?: string; href?: string }
  cta_secondary?: { label?: string; href?: string }
}
type AboutValue = { headline?: string; body?: string; values?: unknown[] }
type ContactValue = {
  email?: string
  location?: string
  social?: {
    github?: string
    linkedin?: string
    facebook?: string
    youtube?: string
    twitter?: string
    x?: string
    telegram?: string
    whatsapp?: string
    scholar?: string
    website?: string
  }
}
type AchievementsValue = {
  items?: { title?: string; detail?: string; year?: string }[]
}

export default async function AdminSettingsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from("site_settings").select("key, value")
  const settings = Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as {
    hero?: HeroValue
    about?: AboutValue
    contact?: ContactValue
    achievements?: AchievementsValue
  }
  const hero = settings.hero ?? {}
  const about = settings.about ?? {}
  const contact = settings.contact ?? {}
  const achievements = settings.achievements ?? {}

  const [branding, nav, memberPermissions, features] = await Promise.all([
    getBranding(),
    getNav(),
    getMemberPermissions(),
    getFeatures(),
  ])

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        eyebrow="Configuration"
        title="Site settings"
        description="Copy and content shown across the public site."
      />

      <form action={saveBranding}>
        <FormCard
          title="Branding"
          description="The site name and logo used in the navbar, footer, and admin shell."
        >
          <FormSection title="Identity">
            <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="site_name">Site name</Label>
                <Input id="site_name" name="site_name" defaultValue={branding.site_name ?? "BlueDot"} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="footer_tagline">Footer tagline</Label>
                <Textarea
                  id="footer_tagline"
                  name="footer_tagline"
                  rows={2}
                  defaultValue={branding.footer_tagline ?? ""}
                />
              </div>
            </div>
            <div className="max-w-md">
              <ImageUpload
                name="logo_url"
                value={branding.logo_url ?? null}
                folder="branding"
                label="Logo (optional)"
                hint="Leave empty to use the animated blue dot. Transparent PNG or SVG recommended."
                aspect="aspect-[3/1]"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save branding</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>

      <form action={saveNav}>
        <FormCard
          title="Navigation"
          description="Control the links shown in the site navbar and footer. Reorder with the arrows and toggle visibility."
        >
          <FormSection title="Menu items">
            <NavEditor initial={nav} />
            <div className="flex justify-end">
              <Button type="submit">Save navigation</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>

      <form action={saveHero}>
        <FormCard title="Hero (home page)" description="The tagline and calls-to-action on the home page.">
          <FormSection title="Copy">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="hero-title">Title</Label>
              <Input id="hero-title" name="title" defaultValue={hero.title ?? "BlueDot"} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tagline">Tagline</Label>
              <Textarea id="tagline" name="tagline" rows={2} defaultValue={hero.tagline ?? ""} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Textarea id="subtitle" name="subtitle" rows={3} defaultValue={hero.subtitle ?? ""} />
            </div>
          </FormSection>

          <FormSection title="Calls to action" description="Two buttons under the hero.">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cta_primary_label">Primary label</Label>
                <Input id="cta_primary_label" name="cta_primary_label" defaultValue={hero.cta_primary?.label ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cta_primary_href">Primary href</Label>
                <Input id="cta_primary_href" name="cta_primary_href" defaultValue={hero.cta_primary?.href ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cta_secondary_label">Secondary label</Label>
                <Input
                  id="cta_secondary_label"
                  name="cta_secondary_label"
                  defaultValue={hero.cta_secondary?.label ?? ""}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cta_secondary_href">Secondary href</Label>
                <Input
                  id="cta_secondary_href"
                  name="cta_secondary_href"
                  defaultValue={hero.cta_secondary?.href ?? ""}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save hero</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>

      <form action={saveAbout}>
        <FormCard title="About page" description="The headline and intro paragraph on /about.">
          <FormSection title="Copy">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="headline">Headline</Label>
              <Input id="headline" name="headline" defaultValue={about.headline ?? ""} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="body">Body (Markdown supported)</Label>
              <Textarea
                id="body"
                name="body"
                rows={8}
                defaultValue={about.body ?? ""}
                className="font-mono text-sm"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save about</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>

      <form action={saveContact}>
        <FormCard title="Contact & social" description="Email, location, and the social links in the footer and footer CTA.">
          <FormSection title="Details">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={contact.email ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="location">Location</Label>
                <Input id="location" name="location" defaultValue={contact.location ?? ""} />
              </div>
            </div>
          </FormSection>
          <FormSection title="Social links" description="Only filled links will be shown on the public site.">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="facebook">Facebook URL</Label>
                <Input id="facebook" name="facebook" defaultValue={contact.social?.facebook ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="youtube">YouTube URL</Label>
                <Input id="youtube" name="youtube" defaultValue={contact.social?.youtube ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="github">GitHub URL</Label>
                <Input id="github" name="github" defaultValue={contact.social?.github ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input id="linkedin" name="linkedin" defaultValue={contact.social?.linkedin ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="twitter">X / Twitter URL</Label>
                <Input
                  id="twitter"
                  name="twitter"
                  defaultValue={contact.social?.twitter ?? contact.social?.x ?? ""}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="scholar">Google Scholar URL</Label>
                <Input id="scholar" name="scholar" defaultValue={contact.social?.scholar ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="website">Website URL</Label>
                <Input id="website" name="website" defaultValue={contact.social?.website ?? ""} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save contact</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>

      <form action={saveFeatures}>
        <FormCard
          title="Features"
          description="Turn optional sections on or off across the site. Individual items can also be toggled on their own admin pages."
        >
          <FormSection title="News links">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border/60 bg-secondary/40 p-4">
              <div className="max-w-md">
                <p className="text-sm font-medium">Show the News links section</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Curated external press mentions and article links shown under{" "}
                  <span className="font-mono">/news</span>. Manage them at{" "}
                  <a href="/admin/news-links" className="underline underline-offset-4 hover:text-accent">
                    Admin → News links
                  </a>
                  .
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  name="news_links_enabled"
                  defaultChecked={features.news_links_enabled !== false}
                  className="peer sr-only"
                />
                <span className="relative inline-block h-6 w-11 rounded-full bg-secondary transition-colors peer-checked:bg-accent">
                  <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-background shadow transition-transform peer-checked:translate-x-5" />
                </span>
                <span className="text-sm font-medium">Enabled</span>
              </label>
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save features</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>

      <form action={saveMemberPermissions}>
        <FormCard
          title="Member permissions"
          description="Which fields signed-in members are allowed to edit on their own profile. Individual members can also have custom overrides on their member page."
        >
          <FormSection title="Allowed fields">
            <PermissionsEditor initial={memberPermissions} />
            <div className="flex justify-end">
              <Button type="submit">Save permissions</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>

      <form action={saveAchievements}>
        <FormCard
          title="Achievements"
          description="Awards, recognitions, and notable mentions. Shown on the home page."
        >
          <FormSection title="Items">
            <AchievementsEditor initial={achievements.items ?? []} />
            <div className="flex justify-end">
              <Button type="submit">Save achievements</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>
    </div>
  )
}
