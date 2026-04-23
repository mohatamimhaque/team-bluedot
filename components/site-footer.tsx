import Link from "next/link"
import { getContact } from "@/lib/queries"
import { BlueDotMark } from "@/components/bluedot-mark"
import { Github, Linkedin, BookOpen, ExternalLink } from "lucide-react"

export async function SiteFooter() {
  const contact = await getContact()

  return (
    <footer className="mt-24 border-t border-border/60 bg-secondary/40">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 md:grid-cols-3 md:px-6">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <BlueDotMark className="h-6 w-6" />
            <span className="font-serif text-lg leading-none tracking-tight">BlueDot</span>
          </Link>
          <p className="mt-3 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
            A research collective working at the intersection of earth systems, urban data, and open scientific
            computing.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Explore</h3>
          <Link href="/team" className="hover:text-accent">Team</Link>
          <Link href="/projects" className="hover:text-accent">Projects</Link>
          <Link href="/events" className="hover:text-accent">Events</Link>
          <Link href="/news" className="hover:text-accent">News</Link>
          <Link href="/media" className="hover:text-accent">Media</Link>
          <Link href="/about" className="hover:text-accent">About</Link>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Contact</h3>
          {contact?.email && (
            <a href={`mailto:${contact.email}`} className="hover:text-accent">{contact.email}</a>
          )}
          {contact?.location && <span className="text-muted-foreground">{contact.location}</span>}
          <div className="mt-2 flex items-center gap-3">
            {contact?.social?.github && (
              <a href={contact.social.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="text-muted-foreground hover:text-accent">
                <Github className="h-4 w-4" />
              </a>
            )}
            {contact?.social?.linkedin && (
              <a href={contact.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="text-muted-foreground hover:text-accent">
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {contact?.social?.scholar && (
              <a href={contact.social.scholar} target="_blank" rel="noreferrer" aria-label="Google Scholar" className="text-muted-foreground hover:text-accent">
                <BookOpen className="h-4 w-4" />
              </a>
            )}
            {contact?.social?.website && (
              <a href={contact.social.website} target="_blank" rel="noreferrer" aria-label="Website" className="text-muted-foreground hover:text-accent">
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-muted-foreground md:flex-row md:items-center md:px-6">
          <p>© {new Date().getFullYear()} BlueDot Research. All rights reserved.</p>
          <p>
            Built openly. <Link href="/admin" className="underline-offset-4 hover:underline">Admin</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
