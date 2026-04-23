"use client"

import { useState, useTransition } from "react"
import { Loader2, KeyRound, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormCard, FormSection } from "@/components/admin/form-card"
import { toast } from "sonner"
import { isNextControlFlowError } from "@/lib/is-redirect-error"

type Props = {
  action: (fd: FormData) => Promise<void>
  forced?: boolean
}

export function PasswordForm({ action, forced }: Props) {
  const [pending, start] = useTransition()
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    start(async () => {
      try {
        await action(fd)
        // server action redirects on success
      } catch (err) {
        if (isNextControlFlowError(err)) throw err
        toast.error(err instanceof Error ? err.message : "Could not update password")
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormCard>
        <FormSection title={forced ? "Set a new password" : "Change password"}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="current_password" className="text-sm font-medium">
              Current password
            </label>
            <div className="relative">
              <Input
                id="current_password"
                name="current_password"
                type={showCurrent ? "text" : "password"}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
                aria-label={showCurrent ? "Hide password" : "Show password"}
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="new_password" className="text-sm font-medium">
                New password
              </label>
              <div className="relative">
                <Input
                  id="new_password"
                  name="new_password"
                  type={showNew ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
                  aria-label={showNew ? "Hide password" : "Show password"}
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Minimum 8 characters.</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="confirm_password" className="text-sm font-medium">
                Confirm new password
              </label>
              <Input
                id="confirm_password"
                name="confirm_password"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
          </div>
        </FormSection>
      </FormCard>

      <div className="flex items-center justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <KeyRound className="mr-1 h-4 w-4" />}
          {pending ? "Updating" : "Update password"}
        </Button>
      </div>
    </form>
  )
}
