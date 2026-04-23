import type { Metadata } from "next"
import Link from "next/link"
import { Mail, MapPin, Github, Facebook, Youtube, Linkedin } from "lucide-react"
import { getContact } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { ContactForm } from "@/components/contact-form"
import { Reveal } from "@/components/motion/reveal"

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a message to Team BlueDot.",
}

export default async function ContactPage() {
  await guardPage("contact")
  const contact = await getContact()
  const social = contact?.social ?? {}

  const channels = [
    contact?.email && {
      icon: Mail,
      label: contact.email,
      href: `mailto:${contact.email}`,
      title: "Email",
    },
    social.facebook && { icon: Facebook, label: "Facebook", href: social.facebook, title: "Facebook" },
    social.youtube && { icon: Youtube, label: "YouTube", href: social.youtube, title: "YouTube" },
    social.github && { icon: Github, label: "GitHub", href: social.github, title: "GitHub" },
    social.linkedin && { icon: Linkedin, label: "LinkedIn", href: social.linkedin, title: "LinkedIn" },
  ].filter(Boolean) as { icon: any; label: string; href: string; title: string }[]

  return (
    <div className="relative">
      <section className="container-page pt-16 pb-10 md:pt-24 md:pb-16">
        <Reveal>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Get in touch</p>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-balance md:text-6xl">
            Say hi. Tell us what you&apos;re building.
          </h1>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            Questions, collaborations, press, speaking invites, or just a friendly hello — drop us a
            message and a member of the team will get back to you.
          </p>
        </Reveal>
      </section>

      <section className="container-page pb-24">
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <Reveal>
            <ContactForm />
          </Reveal>
          <Reveal delay={0.05}>
            <aside className="glass rounded-2xl border border-glass-border p-6">
              <h2 className="font-serif text-xl tracking-tight">Other ways to reach us</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Prefer a channel? Pick whichever works for you.
              </p>
              <ul className="mt-5 flex flex-col gap-3">
                {contact?.location && (
                  <li className="flex items-start gap-3 text-sm">
                    <MapPin className="mt-0.5 size-4 text-accent" />
                    <span className="text-foreground/90">{contact.location}</span>
                  </li>
                )}
                {channels.map((c) => {
                  const Icon = c.icon
                  return (
                    <li key={c.href}>
                      <Link
                        href={c.href}
                        target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                        rel="noreferrer"
                        className="group inline-flex items-center gap-3 text-sm text-foreground/90 hover:text-primary"
                      >
                        <Icon className="size-4 text-accent" />
                        <span className="truncate underline-offset-4 group-hover:underline">{c.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </aside>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
