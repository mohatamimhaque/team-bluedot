import { createClient } from "@/lib/supabase/server"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { FormCard } from "@/components/admin/form-card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { saveHero, saveAbout, saveContact } from "./actions"

export default async function AdminSettingsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from("site_settings").select("key, value")
  const settings = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]))
  const hero = settings.hero ?? {}
  const about = settings.about ?? {}
  const contact = settings.contact ?? {}

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Site settings"
        description="Headline copy and contact info shown across the public site."
      />

      <form action={saveHero} className="space-y-4">
        <FormCard title="Hero (home page)">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={hero.title ?? "BlueDot"} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Textarea id="tagline" name="tagline" rows={2} defaultValue={hero.tagline ?? ""} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Textarea id="subtitle" name="subtitle" rows={2} defaultValue={hero.subtitle ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cta_primary_label">Primary CTA label</Label>
              <Input id="cta_primary_label" name="cta_primary_label" defaultValue={hero.cta_primary?.label ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cta_primary_href">Primary CTA href</Label>
              <Input id="cta_primary_href" name="cta_primary_href" defaultValue={hero.cta_primary?.href ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cta_secondary_label">Secondary CTA label</Label>
              <Input
                id="cta_secondary_label"
                name="cta_secondary_label"
                defaultValue={hero.cta_secondary?.label ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cta_secondary_href">Secondary CTA href</Label>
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
        </FormCard>
      </form>

      <form action={saveAbout} className="space-y-4">
        <FormCard title="About">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="headline">Headline</Label>
              <Input id="headline" name="headline" defaultValue={about.headline ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body">Body</Label>
              <Textarea id="body" name="body" rows={5} defaultValue={about.body ?? ""} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit">Save about</Button>
          </div>
        </FormCard>
      </form>

      <form action={saveContact} className="space-y-4">
        <FormCard title="Contact & social">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" defaultValue={contact.email ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" defaultValue={contact.location ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="github">GitHub URL</Label>
              <Input id="github" name="github" defaultValue={contact.social?.github ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scholar">Google Scholar URL</Label>
              <Input id="scholar" name="scholar" defaultValue={contact.social?.scholar ?? ""} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input id="linkedin" name="linkedin" defaultValue={contact.social?.linkedin ?? ""} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit">Save contact</Button>
          </div>
        </FormCard>
      </form>
    </div>
  )
}
