"use client"

import { useMemo, useState, useTransition } from "react"
import { KeyRound, Loader2, Mail, ShieldAlert, ShieldCheck, Trash2, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { FIELD_DEFS } from "@/lib/permissions"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { toast } from "sonner"

function generateTempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%"
  let out = ""
  for (let i = 0; i < 12; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

type Props = {
  memberId: string
  memberEmail: string | null
  userId: string | null
  mustChangePassword: boolean
  editableFieldsMode: "inherit" | "custom"
  editableFieldsCustom: string[]
  createAccount: (fd: FormData) => Promise<void>
  resetPassword: (fd: FormData) => Promise<void>
  removeAccount: () => Promise<void>
  saveEditableFields: (fd: FormData) => Promise<void>
}

export function MemberAccountCard(props: Props) {
  const {
    memberId,
    memberEmail,
    userId,
    mustChangePassword,
    editableFieldsMode,
    editableFieldsCustom,
    createAccount,
    resetPassword,
    removeAccount,
    saveEditableFields,
  } = props

  return (
    <div className="flex flex-col gap-6">
      <FormCard
        title="Account & access"
        description={
          userId
            ? "This member can sign in with their email and password."
            : "This member doesn't have a login yet. Create one to give them access to their profile editor."
        }
      >
        {!userId ? (
          <CreateAccountSection
            memberEmail={memberEmail}
            createAccount={createAccount}
            memberId={memberId}
          />
        ) : (
          <LinkedAccountSection
            memberEmail={memberEmail}
            mustChangePassword={mustChangePassword}
            resetPassword={resetPassword}
            removeAccount={removeAccount}
          />
        )}
      </FormCard>

      <FormCard
        title="Editable fields"
        description="Which fields this member is allowed to edit from their self-service portal."
      >
        <EditableFieldsSection
          memberId={memberId}
          initialMode={editableFieldsMode}
          initialCustom={editableFieldsCustom}
          saveEditableFields={saveEditableFields}
        />
      </FormCard>
    </div>
  )
}

function CreateAccountSection({
  memberEmail,
  memberId,
  createAccount,
}: {
  memberEmail: string | null
  memberId: string
  createAccount: (fd: FormData) => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [email, setEmail] = useState(memberEmail ?? "")
  const [password, setPassword] = useState(generateTempPassword())
  const [mustChange, setMustChange] = useState(true)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (mustChange) fd.set("must_change_password", "on")
    else fd.delete("must_change_password")
    start(async () => {
      try {
        await createAccount(fd)
        toast.success("Member account created")
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not create account")
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormSection title="Invite details">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`acc-email-${memberId}`}>Email</Label>
            <Input
              id={`acc-email-${memberId}`}
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@example.com"
            />
            <p className="text-xs text-muted-foreground">
              The member signs in with this address.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`acc-pw-${memberId}`}>Temporary password</Label>
            <div className="flex gap-2">
              <Input
                id={`acc-pw-${memberId}`}
                name="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button type="button" variant="secondary" onClick={() => setPassword(generateTempPassword())}>
                Regenerate
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Share this once, then enforce change on first sign-in.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Switch
            id={`must-change-new-${memberId}`}
            checked={mustChange}
            onCheckedChange={setMustChange}
          />
          <Label htmlFor={`must-change-new-${memberId}`} className="cursor-pointer">
            Require password change on first sign-in
          </Label>
        </div>
      </FormSection>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <UserPlus className="mr-1 h-4 w-4" />}
          {pending ? "Creating" : "Create account"}
        </Button>
      </div>
    </form>
  )
}

function LinkedAccountSection({
  memberEmail,
  mustChangePassword,
  resetPassword,
  removeAccount,
}: {
  memberEmail: string | null
  mustChangePassword: boolean
  resetPassword: (fd: FormData) => Promise<void>
  removeAccount: () => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [removing, startRemove] = useTransition()
  const [password, setPassword] = useState(generateTempPassword())
  const [mustChange, setMustChange] = useState(true)

  function onReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (mustChange) fd.set("must_change_password", "on")
    else fd.delete("must_change_password")
    start(async () => {
      try {
        await resetPassword(fd)
        toast.success("Password reset")
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not reset password")
      }
    })
  }

  function onRemove() {
    if (!confirm("Remove this member's login? They will lose access to /account until you create a new account.")) return
    startRemove(async () => {
      try {
        await removeAccount()
        toast.success("Account removed")
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not remove account")
      }
    })
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center gap-3 rounded-md border border-border/60 bg-secondary/40 p-3 text-sm">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-accent">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="truncate">{memberEmail ?? "—"}</span>
          </div>
          {mustChangePassword && (
            <div className="mt-0.5 flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
              <ShieldAlert className="h-3.5 w-3.5" /> Will be forced to change password on next sign-in
            </div>
          )}
        </div>
      </div>

      <form onSubmit={onReset} className="flex flex-col gap-4 rounded-md border border-border/60 p-4">
        <FormSection title="Reset password">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>New password</Label>
              <div className="flex gap-2">
                <Input
                  name="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button type="button" variant="secondary" onClick={() => setPassword(generateTempPassword())}>
                  Regenerate
                </Button>
              </div>
            </div>
            <div className="flex items-end gap-3">
              <Switch id="must-change-reset" checked={mustChange} onCheckedChange={setMustChange} />
              <Label htmlFor="must-change-reset" className="cursor-pointer">
                Force change on next sign-in
              </Label>
            </div>
          </div>
        </FormSection>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={onRemove}
            disabled={removing}
          >
            {removing ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />}
            Remove login
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <KeyRound className="mr-1 h-4 w-4" />}
            {pending ? "Resetting" : "Reset password"}
          </Button>
        </div>
      </form>
    </div>
  )
}

function EditableFieldsSection({
  memberId,
  initialMode,
  initialCustom,
  saveEditableFields,
}: {
  memberId: string
  initialMode: "inherit" | "custom"
  initialCustom: string[]
  saveEditableFields: (fd: FormData) => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [mode, setMode] = useState<"inherit" | "custom">(initialMode)
  const [selected, setSelected] = useState<Set<string>>(new Set(initialCustom))

  const groups = useMemo(() => {
    const g: Record<string, typeof FIELD_DEFS> = { Profile: [], About: [], Links: [] }
    for (const f of FIELD_DEFS) g[f.group].push(f)
    return g
  }, [])

  function toggle(k: string, v: boolean) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (v) next.add(k)
      else next.delete(k)
      return next
    })
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.set("mode", mode)
    // Replace current field entries with the managed set so nothing stale leaks in.
    fd.delete("field")
    if (mode === "custom") for (const k of selected) fd.append("field", k)
    start(async () => {
      try {
        await saveEditableFields(fd)
        toast.success("Permissions saved")
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not save permissions")
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 p-6">
      <div className="flex flex-wrap gap-2 text-sm">
        <label
          className={`cursor-pointer rounded-md border px-3 py-1.5 ${
            mode === "inherit" ? "border-accent bg-accent/10 text-accent" : "border-border bg-background"
          }`}
        >
          <input
            type="radio"
            name="mode-ui"
            className="sr-only"
            checked={mode === "inherit"}
            onChange={() => setMode("inherit")}
          />
          Inherit global permissions
        </label>
        <label
          className={`cursor-pointer rounded-md border px-3 py-1.5 ${
            mode === "custom" ? "border-accent bg-accent/10 text-accent" : "border-border bg-background"
          }`}
        >
          <input
            type="radio"
            name="mode-ui"
            className="sr-only"
            checked={mode === "custom"}
            onChange={() => setMode("custom")}
          />
          Custom for this member
        </label>
      </div>

      {mode === "custom" && (
        <div className="flex flex-col gap-6 rounded-md border border-border/60 bg-background p-4">
          {(Object.keys(groups) as Array<keyof typeof groups>).map((g) => (
            <div key={g}>
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">{g}</h3>
              <div className="grid gap-2 md:grid-cols-2">
                {groups[g].map((f) => {
                  const on = selected.has(f.key)
                  return (
                    <label
                      key={f.key}
                      className="flex cursor-pointer items-start gap-2.5 rounded-md border border-border/60 bg-background p-2.5 hover:bg-secondary/40"
                    >
                      <Checkbox checked={on} onCheckedChange={(v) => toggle(f.key, v === true)} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{f.label}</div>
                        {f.hint && <div className="text-xs text-muted-foreground">{f.hint}</div>}
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
          {pending ? "Saving" : "Save permissions"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {memberId ? "" : ""}Per-member overrides take precedence over the global permissions.
      </p>
    </form>
  )
}
