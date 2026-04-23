import { requireMember } from "@/lib/auth"
import { PasswordForm } from "@/components/account/password-form"
import { changeOwnPassword } from "../actions"

export const metadata = { title: "Change password" }
export const dynamic = "force-dynamic"

type PageProps = { searchParams: Promise<{ forced?: string }> }

export default async function AccountPasswordPage({ searchParams }: PageProps) {
  const session = await requireMember()
  const sp = await searchParams
  const forced = sp?.forced === "1" || session.mustChangePassword

  return (
    <div className="flex flex-col gap-4">
      <header>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Security</p>
        <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">Change your password</h1>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          {forced
            ? "You're using a temporary password. Please set a new one to continue."
            : "Use at least 8 characters. A mix of letters, numbers, and symbols is safest."}
        </p>
      </header>
      <PasswordForm action={changeOwnPassword} forced={forced} />
    </div>
  )
}
