import { createClient } from "@/lib/supabase/server"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { saveHero, saveAbout, saveContact } from "./actions"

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
  social?: { github?: string; scholar?: string; linkedin?: string }
}

export default async function AdminSettingsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from("site_settings").select("key, value")
  const settings = Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as {
    hero?: HeroValue
    about?: AboutValue
    contact?: ContactValue
  }
  const hero = settings.hero ?? {}
  const about = settings.about ?? {}
  const contact = settings.contact ?? {}

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        eyebrow="Configuration"
        title="Site settings"
        description="Headline copy and contact info shown across the public site."
      />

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
              <Textarea id="subtitle" name="subtitle" rows={2} defaultValue={hero.subtitle ?? ""} />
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
              <Label htmlFor="body">Body</Label>
              <Textarea id="body" name="body" rows={5} defaultValue={about.body ?? ""} />
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save about</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>

      <form action={saveContact}>
        <FormCard title="Contact & social" description="Email, location, and social links in the footer.">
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
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="github">GitHub URL</Label>
                <Input id="github" name="github" defaultValue={contact.social?.github ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="scholar">Google Scholar URL</Label>
                <Input id="scholar" name="scholar" defaultValue={contact.social?.scholar ?? ""} />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input id="linkedin" name="linkedin" defaultValue={contact.social?.linkedin ?? ""} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save contact</Button>
            </div>
          </FormSection>
        </FormCard>
      </form>
    </div>
  )
}
