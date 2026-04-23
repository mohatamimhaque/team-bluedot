import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function SignUpDisabledPage() {
  return (
    <div className="w-full max-w-sm">
      <Card className="border-border/70">
        <CardHeader>
          <CardTitle className="font-serif text-2xl tracking-tight">Accounts are invite-only</CardTitle>
          <CardDescription>
            BlueDot team accounts are created by an admin. If you&apos;re joining the team, contact your team lead to
            receive a login and a temporary password.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Link
            href="/auth/login"
            className="inline-flex h-10 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Go to sign in
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-10 items-center justify-center rounded-md border border-border/70 bg-background px-4 text-sm text-foreground transition-colors hover:bg-secondary"
          >
            Contact the team
          </Link>
        </CardContent>
      </Card>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        <Link href="/" className="underline-offset-4 hover:underline">
          Back to site
        </Link>
      </p>
    </div>
  )
}
