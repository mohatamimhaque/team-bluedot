"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CalendarDays,
  Newspaper,
  Link2,
  ImageIcon,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { BlueDotMark } from "@/components/bluedot-mark"

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/events", label: "Events", icon: CalendarDays },
  { href: "/admin/news", label: "News", icon: Newspaper },
  { href: "/admin/news-links", label: "News links", icon: Link2 },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
]

export function AdminShell({
  children,
  userEmail,
  brandName = "BlueDot",
  logoUrl = null,
}: {
  children: ReactNode
  userEmail: string
  brandName?: string
  logoUrl?: string | null
}) {
  const pathname = usePathname()
  const router = useRouter()

  const isActive = (href: string, exact = false) => {
    if (exact) return pathname === href
    return pathname === href || pathname.startsWith(href + "/")
  }

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border/60 bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border/60 px-5">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl || "/placeholder.svg"} alt={`${brandName} logo`} className="h-6 w-auto rounded-sm object-contain" />
          ) : (
            <BlueDotMark className="h-6 w-6" />
          )}
          <span className="font-serif text-lg tracking-tight">{brandName}</span>
          <span className="ml-auto text-[10px] uppercase tracking-widest text-muted-foreground">Admin</span>
        </div>
        <nav aria-label="Admin navigation" className="flex-1 px-3 py-4">
          <ul className="flex flex-col gap-0.5">
            {NAV.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href, item.exact)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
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
        <div className="border-t border-sidebar-border/60 p-3">
          <div className="mb-3 px-2 text-xs text-muted-foreground">
            <p className="truncate">{userEmail}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Button asChild variant="ghost" size="sm" className="justify-start gap-2">
              <Link href="/" target="_blank">
                <ExternalLink className="h-4 w-4" /> View site
              </Link>
            </Button>
            <Button variant="ghost" size="sm" className="justify-start gap-2" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex min-h-svh flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-border/60 bg-background px-4 md:px-6">
          <div className="md:hidden">
            <Link href="/admin" className="flex items-center gap-2">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl || "/placeholder.svg"} alt={`${brandName} logo`} className="h-5 w-auto rounded-sm object-contain" />
              ) : (
                <BlueDotMark className="h-5 w-5" />
              )}
              <span className="font-serif text-base">{brandName} Admin</span>
            </Link>
          </div>
          <div className="hidden md:block" />
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="bg-transparent">
              <Link href="/" target="_blank">
                View site <ExternalLink className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </header>

        {/* Mobile nav */}
        <nav aria-label="Admin mobile" className="flex overflow-x-auto border-b border-border/60 bg-background px-2 md:hidden">
          <ul className="flex min-w-full gap-1 py-2">
            {NAV.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href, item.exact)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm",
                      active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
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

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  )
}
