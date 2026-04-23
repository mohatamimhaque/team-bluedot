import type { ReactNode } from "react"
import Link from "next/link"
import { BlueDotMark } from "@/components/bluedot-mark"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b border-border/60">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <BlueDotMark className="h-7 w-7" />
            <span className="font-serif text-xl tracking-tight">BlueDot</span>
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-6">{children}</main>
    </div>
  )
}
