"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

async function resolveLandingPath(userId: string, requestedNext: string | null): Promise<string> {
  // Ask the server what to do — admins go to /admin, members to /account,
  // unless the caller asked for a specific path (and they are allowed to visit it).
  try {
    const res = await fetch("/api/auth/after-login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId, next: requestedNext }),
      cache: "no-store",
    })
    if (!res.ok) return "/account"
    const data = (await res.json()) as { path: string }
    return data.path || "/account"
  } catch {
    return "/account"
  }
}

export default function LoginPage() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get("next")
  const urlError = params.get("error")

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(
    urlError === "no_profile"
      ? "Your account isn't linked to a member profile yet. Please contact an admin."
      : null,
  )
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)
    try {
      const supabase = createClient()
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      const userId = data.user?.id
      if (!userId) throw new Error("Sign-in failed")
      const dest = await resolveLandingPath(userId, next)
      router.push(dest)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="w-full max-w-sm">
      <Card className="border-border/70">
        <CardHeader>
          <CardTitle className="font-serif text-2xl tracking-tight">Sign in</CardTitle>
          <CardDescription>Admins manage the site. Members manage their own profile.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={pending} className="w-full">
              {pending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
              {pending ? "Signing in" : "Sign in"}
            </Button>
          </form>
          <p className="mt-5 text-center text-xs text-muted-foreground">
            Member accounts are created by an admin. If you&apos;ve lost access, contact your team lead.
          </p>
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
