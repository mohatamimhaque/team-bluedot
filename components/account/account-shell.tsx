"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Home, User, KeyRound, LogOut, ExternalLink, AlertTriangle } from "lucide-react"
import { BlueDotMark } from "@/components/bluedot-mark"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

type Props = {
  children: ReactNode
  brandName: string
  logoUrl: string | null
  email: string
  memberName: string
  photoUrl: string | null
  memberSlug: string | null
  mustChangePassword: boolean
}

const NAV = [
  { href: "/account", label: "Overview", icon: Home },
  { href: "/account/profile", label: "Edit profile", icon: User },
  { href: "/account/password", label: "Password", icon: KeyRound },
]

export function AccountShell(props: Props) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            {props.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={props.logoUrl || "/placeholder.svg"} alt={`${props.brandName} logo`} className="h-7 w-auto rounded-sm object-contain" />
            ) : (
              <BlueDotMark className="h-7 w-7" />
            )}
            <span className="font-serif text-lg tracking-tight">{props.brandName}</span>
          </Link>
          <span className="ml-2 hidden rounded-full border border-border/60 px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground md:inline">
            Member portal
          </span>
          <div className="ml-auto flex items-center gap-2">
            {props.memberSlug && (
              <Button asChild variant="ghost" size="sm">
                <Link href={`/team/${props.memberSlug}`} className="gap-1.5">
                  View public page <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
            )}
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-1.5">
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-[260px_1fr]">
        <aside className="flex flex-col gap-4 md:sticky md:top-24 md:self-start">
          <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-4">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-secondary">
              {props.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={props.photoUrl || "/placeholder.svg"} alt={props.memberName} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm font-medium text-muted-foreground">
                  {props.memberName.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{props.memberName}</p>
              <p className="truncate text-xs text-muted-foreground">{props.email}</p>
            </div>
          </div>

          <nav aria-label="Account">
            <ul className="flex flex-col gap-1">
              {NAV.map((item) => {
                const Icon = item.icon
                const active =
                  item.href === "/account"
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(item.href + "/")
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                        active
                          ? "bg-accent/15 text-accent"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </aside>

        <main className="flex min-w-0 flex-col gap-6">
          {props.mustChangePassword && pathname !== "/account/password" && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">You&apos;re using a temporary password.</p>
                <p className="text-xs opacity-90">
                  Please{" "}
                  <Link href="/account/password" className="underline underline-offset-4">
                    change your password
                  </Link>{" "}
                  before editing your profile.
                </p>
              </div>
            </div>
          )}
          {props.children}
        </main>
      </div>
    </div>
  )
}
