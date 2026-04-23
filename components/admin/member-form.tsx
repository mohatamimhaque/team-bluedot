"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { ImageUpload } from "@/components/admin/image-upload"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { toast } from "sonner"
import { isNextControlFlowError } from "@/lib/is-redirect-error"
import type { Member } from "@/lib/types"

const ROLE_OPTIONS = [
  "Team Lead",
  "Co-Lead",
  "Engineer",
  "Researcher",
  "Designer",
  "Member",
  "Mentor",
  "Advisor",
  "Alumni",
]

export function MemberForm({
  member,
  action,
}: {
  member?: Member
  action: (fd: FormData) => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [isActive, setIsActive] = useState(member?.is_active ?? true)
  const [isPublic, setIsPublic] = useState(member?.is_public ?? true)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (isActive) fd.set("is_active", "on")
    else fd.delete("is_active")
    if (isPublic) fd.set("is_public", "on")
    else fd.delete("is_public")
    start(async () => {
      try {
        await action(fd)
      } catch (err) {
        if (isNextControlFlowError(err)) throw err
        toast.error(err instanceof Error ? err.message : "Could not save")
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormCard>
        <FormSection title="Profile" description="Name, role, and basics.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Full name" required>
              <Input name="full_name" defaultValue={member?.full_name ?? ""} required />
            </Field>
            <Field label="Slug" hint="URL segment (e.g. jane-doe). Leave blank to auto-generate.">
              <Input name="slug" defaultValue={member?.slug ?? ""} placeholder="auto from name" />
            </Field>
            <Field label="Role" required>
              <select
                name="role"
                defaultValue={member?.role ?? "Member"}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Title" hint="e.g. Undergraduate researcher, CS student">
              <Input name="title" defaultValue={member?.title ?? ""} />
            </Field>
            <Field label="Affiliation" hint="Current school or institution">
              <Input name="affiliation" defaultValue={member?.affiliation ?? ""} />
            </Field>
            <Field label="Email">
              <Input name="email" type="email" defaultValue={member?.email ?? ""} />
            </Field>
          </div>
          <Field label="Short bio" hint="One-line intro shown in small cards. Plain text.">
            <Textarea name="bio" rows={3} defaultValue={member?.bio ?? ""} />
          </Field>
        </FormSection>

        <FormSection title="Detailed description" description="Shown on the profile page. Supports Markdown.">
          <Field label="Description (Markdown)">
            <Textarea
              name="description"
              rows={8}
              defaultValue={member?.description ?? ""}
              placeholder={"## About me\n\nI'm a…"}
              className="font-mono text-sm"
            />
          </Field>
        </FormSection>

        <FormSection title="Education & extracurricular" description="Markdown supported.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Education (Markdown)">
              <Textarea
                name="education"
                rows={6}
                defaultValue={member?.education ?? ""}
                placeholder={"- BSc in CSE, Univ. of Dhaka (expected 2027)\n- Notre Dame College, HSC 2023"}
                className="font-mono text-sm"
              />
            </Field>
            <Field label="Extracurricular (Markdown)">
              <Textarea
                name="extracurricular"
                rows={6}
                defaultValue={member?.extracurricular ?? ""}
                placeholder={"- Robotics club lead\n- NASA Space Apps organizer 2024"}
                className="font-mono text-sm"
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Photo" description="A square or portrait photo works best.">
          <ImageUpload name="photo_url" value={member?.photo_url} folder="members" aspect="aspect-square max-w-xs" />
        </FormSection>

        <FormSection title="Tags" description="Comma or newline separated.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Interests">
              <Textarea name="interests" rows={2} defaultValue={(member?.interests ?? []).join(", ")} />
            </Field>
            <Field label="Skills">
              <Textarea name="skills" rows={2} defaultValue={(member?.skills ?? []).join(", ")} />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Social & links" description="All optional.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="GitHub">
              <Input name="social_github" defaultValue={member?.social?.github ?? ""} placeholder="https://github.com/…" />
            </Field>
            <Field label="LinkedIn">
              <Input name="social_linkedin" defaultValue={member?.social?.linkedin ?? ""} />
            </Field>
            <Field label="Facebook">
              <Input name="social_facebook" defaultValue={member?.social?.facebook ?? ""} />
            </Field>
            <Field label="X / Twitter">
              <Input name="social_x" defaultValue={member?.social?.x ?? member?.social?.twitter ?? ""} />
            </Field>
            <Field label="YouTube">
              <Input name="social_youtube" defaultValue={member?.social?.youtube ?? ""} />
            </Field>
            <Field label="Telegram" hint="Handle or full URL">
              <Input name="social_telegram" defaultValue={member?.social?.telegram ?? ""} placeholder="@handle" />
            </Field>
            <Field label="WhatsApp" hint="Phone number with country code or wa.me URL">
              <Input name="social_whatsapp" defaultValue={member?.social?.whatsapp ?? ""} placeholder="+8801…" />
            </Field>
            <Field label="Google Scholar">
              <Input name="social_scholar" defaultValue={member?.social?.scholar ?? ""} />
            </Field>
            <Field label="ORCID">
              <Input name="social_orcid" defaultValue={member?.social?.orcid ?? ""} />
            </Field>
            <Field label="Personal website">
              <Input name="social_website" defaultValue={member?.social?.website ?? ""} />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Display">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Sort order" hint="Lower numbers appear first.">
              <Input name="sort_order" type="number" defaultValue={member?.sort_order ?? 0} />
            </Field>
            <div className="flex items-end gap-3">
              <Switch id="is_active" checked={isActive} onCheckedChange={setIsActive} />
              <Label htmlFor="is_active" className="cursor-pointer">
                Active
              </Label>
            </div>
            <div className="flex items-end gap-3">
              <Switch id="is_public" checked={isPublic} onCheckedChange={setIsPublic} />
              <Label htmlFor="is_public" className="cursor-pointer">
                Show on public site
              </Label>
            </div>
          </div>
        </FormSection>
      </FormCard>

      <div className="flex items-center justify-end gap-3">
        <Button asChild variant="ghost">
          <Link href="/admin/members">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
          {pending ? "Saving" : member ? "Save changes" : "Create member"}
        </Button>
      </div>
    </form>
  )
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="ml-0.5 text-primary">*</span>}
      </label>
      {hint && <p className="-mt-1 text-xs text-muted-foreground">{hint}</p>}
      {children}
    </div>
  )
}
