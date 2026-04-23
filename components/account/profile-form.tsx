"use client"

import { useMemo, useTransition } from "react"
import { Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ImageUpload } from "@/components/admin/image-upload"
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { FIELD_DEFS, type EditableFieldKey, type FieldDef } from "@/lib/permissions"
import { toast } from "sonner"
import { isNextControlFlowError } from "@/lib/is-redirect-error"
import type { Member } from "@/lib/types"

type Props = {
  member: Member
  allowed: EditableFieldKey[]
  action: (fd: FormData) => Promise<void>
}

function valueForField(member: Member, f: FieldDef): string | string[] | null | undefined {
  if (f.key.startsWith("social_")) {
    const k = f.key.replace(/^social_/, "") as keyof NonNullable<Member["social"]>
    const social = member.social ?? {}
    if (k === "twitter") return (social as any).twitter ?? (social as any).x ?? ""
    return (social as any)[k] ?? ""
  }
  if (f.kind === "list") {
    const v = (member as any)[f.key] as string[] | null
    return (v ?? []).join(", ")
  }
  return (member as any)[f.key] ?? ""
}

function descriptionForGroup(g: FieldDef["group"]) {
  switch (g) {
    case "Profile":
      return "Headshot, role details, and how people can reach you."
    case "About":
      return "Tell the world who you are. Markdown supported."
    case "Links":
      return "Optional social and web links. Leave blank to hide."
  }
}

export function ProfileForm({ member, allowed, action }: Props) {
  const [pending, start] = useTransition()
  const allowedSet = useMemo(() => new Set(allowed), [allowed])
  const defs = FIELD_DEFS.filter((f) => allowedSet.has(f.key))
  const groups = useMemo(() => {
    const g: Record<FieldDef["group"], FieldDef[]> = { Profile: [], About: [], Links: [] }
    for (const f of defs) g[f.group].push(f)
    return g
  }, [defs])

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    start(async () => {
      try {
        await action(fd)
        toast.success("Profile saved")
      } catch (err) {
        if (isNextControlFlowError(err)) throw err
        toast.error(err instanceof Error ? err.message : "Could not save")
      }
    })
  }

  if (defs.length === 0) {
    return (
      <div className="rounded-xl border border-border/70 bg-card p-4">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Nothing to edit yet</EmptyTitle>
            <EmptyDescription>
              Your admin hasn&apos;t unlocked any fields for self-service editing. If that&apos;s a surprise, please
              reach out to your team lead.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {(Object.keys(groups) as Array<FieldDef["group"]>).map((g) => {
        const list = groups[g]
        if (list.length === 0) return null
        return (
          <section key={g} className="rounded-xl border border-border/70 bg-card">
            <header className="flex flex-col gap-1 border-b border-border/60 p-6">
              <h2 className="font-serif text-xl tracking-tight">{g}</h2>
              <p className="text-xs text-muted-foreground">{descriptionForGroup(g)}</p>
            </header>
            <div className="grid gap-4 p-6 md:grid-cols-2">
              {list.map((f) => (
                <div
                  key={f.key}
                  className={
                    f.kind === "textarea" || f.kind === "image" ? "md:col-span-2" : "md:col-span-1"
                  }
                >
                  <FieldControl member={member} field={f} />
                </div>
              ))}
            </div>
          </section>
        )
      })}

      <div className="flex items-center justify-end gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
          {pending ? "Saving" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}

function FieldControl({ member, field }: { member: Member; field: FieldDef }) {
  const value = valueForField(member, field)
  if (field.kind === "image") {
    return (
      <ImageUpload
        name={field.key}
        value={(value as string) || null}
        folder="members"
        label={field.label}
        hint={field.hint}
        aspect="aspect-square max-w-xs"
      />
    )
  }
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={field.key} className="text-sm font-medium">
        {field.label}
      </label>
      {field.hint && <p className="-mt-1 text-xs text-muted-foreground">{field.hint}</p>}
      {field.kind === "textarea" ? (
        <Textarea
          id={field.key}
          name={field.key}
          rows={field.rows ?? 4}
          defaultValue={(value as string) ?? ""}
          placeholder={field.placeholder}
          className={
            field.key === "description" || field.key === "education" || field.key === "extracurricular"
              ? "font-mono text-sm"
              : undefined
          }
        />
      ) : field.kind === "list" ? (
        <Textarea id={field.key} name={field.key} rows={2} defaultValue={(value as string) ?? ""} />
      ) : (
        <Input
          id={field.key}
          name={field.key}
          type={field.kind === "email" ? "email" : "text"}
          defaultValue={(value as string) ?? ""}
        />
      )}
    </div>
  )
}
