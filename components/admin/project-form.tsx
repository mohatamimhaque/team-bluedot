"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { ImageUpload } from "@/components/admin/image-upload"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { toast } from "sonner"
import { isNextControlFlowError } from "@/lib/is-redirect-error"
import type { Member, Project } from "@/lib/types"

const STATUS_OPTIONS = ["active", "completed", "archived"]

export function ProjectForm({
  project,
  allMembers,
  selectedMemberIds = [],
  action,
}: {
  project?: Project
  allMembers: Pick<Member, "id" | "full_name" | "role">[]
  selectedMemberIds?: string[]
  action: (fd: FormData) => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [members, setMembers] = useState<Set<string>>(new Set(selectedMemberIds))
  const [isFeatured, setIsFeatured] = useState<boolean>(project?.is_featured ?? false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.delete("member_ids")
    for (const id of members) fd.append("member_ids", id)
    if (isFeatured) fd.set("is_featured", "on")
    else fd.delete("is_featured")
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
        <FormSection title="Project" description="Title, summary, status.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title" required>
              <Input name="title" defaultValue={project?.title ?? ""} required />
            </Field>
            <Field label="Slug" hint="URL segment. Leave blank to auto-generate.">
              <Input name="slug" defaultValue={project?.slug ?? ""} />
            </Field>
            <Field label="Status">
              <select
                name="status"
                defaultValue={project?.status ?? "active"}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sort order">
              <Input name="sort_order" type="number" defaultValue={project?.sort_order ?? 0} />
            </Field>
            <div className="flex items-end gap-3 md:col-span-2">
              <Switch id="is_featured" checked={isFeatured} onCheckedChange={setIsFeatured} />
              <Label htmlFor="is_featured" className="cursor-pointer">
                Featured
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  Highlight this project on the Home and Projects pages.
                </span>
              </Label>
            </div>
            <Field label="Started on">
              <Input name="started_on" type="date" defaultValue={project?.started_on ?? ""} />
            </Field>
            <Field label="Ended on">
              <Input name="ended_on" type="date" defaultValue={project?.ended_on ?? ""} />
            </Field>
          </div>
          <Field label="Summary" hint="One sentence, shown in cards.">
            <Textarea name="summary" rows={2} defaultValue={project?.summary ?? ""} />
          </Field>
          <Field label="Description" hint="Markdown supported. Shown on the project page.">
            <Textarea
              name="description"
              rows={8}
              defaultValue={project?.description ?? ""}
              className="font-mono text-sm"
            />
          </Field>
          <Field label="Tags" hint="Comma or newline separated.">
            <Input name="tags" defaultValue={(project?.tags ?? []).join(", ")} />
          </Field>
        </FormSection>

        <FormSection title="Cover image">
          <ImageUpload name="cover_url" value={project?.cover_url} folder="projects" />
        </FormSection>

        <FormSection title="Links">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="GitHub URL">
              <Input name="link_github" defaultValue={project?.links?.github ?? ""} />
            </Field>
            <Field label="Paper URL">
              <Input name="link_paper" defaultValue={project?.links?.paper ?? ""} />
            </Field>
            <Field label="Site URL">
              <Input name="link_site" defaultValue={project?.links?.site ?? ""} />
            </Field>
            <Field label="Demo URL">
              <Input name="link_demo" defaultValue={project?.links?.demo ?? ""} />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Team" description="Which members are on this project?">
          {allMembers.length === 0 ? (
            <p className="text-sm text-muted-foreground">Add team members first to assign them to projects.</p>
          ) : (
            <ul className="grid gap-2 md:grid-cols-2">
              {allMembers.map((m) => {
                const checked = members.has(m.id)
                return (
                  <li key={m.id}>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-md border border-border/60 bg-background px-3 py-2 text-sm hover:border-accent/60">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) => {
                          setMembers((prev) => {
                            const next = new Set(prev)
                            if (v) next.add(m.id)
                            else next.delete(m.id)
                            return next
                          })
                        }}
                      />
                      <span className="flex-1 truncate">{m.full_name}</span>
                      <span className="text-xs text-muted-foreground">{m.role}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
          )}
        </FormSection>
      </FormCard>

      <div className="flex items-center justify-end gap-3">
        <Button asChild variant="ghost">
          <Link href="/admin/projects">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
          {pending ? "Saving" : project ? "Save changes" : "Create project"}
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
        {required && <span className="ml-0.5 text-accent">*</span>}
      </label>
      {hint && <p className="-mt-1 text-xs text-muted-foreground">{hint}</p>}
      {children}
    </div>
  )
}
