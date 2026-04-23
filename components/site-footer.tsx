import Link from "next/link"
import { Facebook, Github, Youtube, Linkedin, Mail } from "lucide-react"
import { BlueDotMark } from "@/components/bluedot-mark"
import { getContact } from "@/lib/queries"

export async function SiteFooter() {
  const contact = await getContact()
  const socials = contact?.social ?? {}
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-24 border-t border-glass-border">
      <div className="container-page grid gap-10 py-14 md:grid-cols-3">
        <div className="flex flex-col gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <BlueDotMark />
            <span className="font-serif text-lg tracking-tight">BlueDot</span>
          </Link>
          <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
            A small team with big dreams. Student-led, Bangladesh-based. Building practical, open technology for
            agriculture, climate, and community.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Explore</h3>
          <Link className="text-muted-foreground transition-colors hover:text-foreground" href="/team">Team</Link>
          <Link className="text-muted-foreground transition-colors hover:text-foreground" href="/projects">Projects</Link>
          <Link className="text-muted-foreground transition-colors hover:text-foreground" href="/news">News</Link>
          <Link className="text-muted-foreground transition-colors hover:text-foreground" href="/events">Events</Link>
          <Link className="text-muted-foreground transition-colors hover:text-foreground" href="/media">Media</Link>
          <Link className="text-muted-foreground transition-colors hover:text-foreground" href="/about">About</Link>
        </div>

        <div className="flex flex-col gap-3 text-sm">
          <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Connect</h3>
          {contact?.email && (
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <Mail className="size-4" /> {contact.email}
            </a>
          )}
          {contact?.location && <span className="text-muted-foreground">{contact.location}</span>}
          <div className="mt-1 inline-flex items-center gap-2">
            {socials.facebook && (
              <a
                href={socials.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="inline-flex size-9 items-center justify-center rounded-full border border-glass-border glass transition-colors hover:text-primary"
              >
                <Facebook className="size-4" />
              </a>
            )}
            {socials.youtube && (
              <a
                href={socials.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="inline-flex size-9 items-center justify-center rounded-full border border-glass-border glass transition-colors hover:text-primary"
              >
                <Youtube className="size-4" />
              </a>
            )}
            {socials.github && (
              <a
                href={socials.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="inline-flex size-9 items-center justify-center rounded-full border border-glass-border glass transition-colors hover:text-primary"
              >
                <Github className="size-4" />
              </a>
            )}
            {socials.linkedin && (
              <a
                href={socials.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="inline-flex size-9 items-center justify-center rounded-full border border-glass-border glass transition-colors hover:text-primary"
              >
                <Linkedin className="size-4" />
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-glass-border/60">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground md:flex-row">
          <p>© {year} Team BlueDot. Built in public.</p>
          <p className="font-mono">
            NASA Space Apps 2025 · Global Nominee ·{" "}
            <Link className="underline-offset-4 hover:underline" href="/admin">
              Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
