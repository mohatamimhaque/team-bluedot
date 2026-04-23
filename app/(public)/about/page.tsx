import Image from "next/image"
import { Mail, MapPin, Sparkles } from "lucide-react"
import { getAbout, getAchievements, getContact } from "@/lib/queries"
import { guardPage } from "@/lib/features"
import { ContactForm } from "@/components/contact-form"
import { SocialIcons } from "@/components/social-links"
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal"
import { Markdown } from "@/components/markdown"

export const metadata = {
  title: "About",
  description: "About Team BlueDot — who we are, how we work, and how to reach us.",
}

export default async function AboutPage() {
  await guardPage("about")
  const [about, achievements, contact] = await Promise.all([getAbout(), getAchievements(), getContact()])

  return (
    <div className="container-page max-w-5xl py-16 md:py-24">
      <Reveal>
        <header className="max-w-3xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">About</p>
          <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
            {about?.headline ?? "We are Team BlueDot."}
          </h1>
          <div className="mt-5 max-w-3xl">
            <Markdown source={about?.body ?? ""} className="markdown text-base md:text-lg" />
          </div>
        </header>
      </Reveal>

      <Reveal>
        <div className="relative mt-12 aspect-[16/8] w-full overflow-hidden rounded-2xl border border-glass-border bg-secondary">
          <Image
            src="/about-team.jpg"
            alt="A BlueDot workspace"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 900px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent" />
        </div>
      </Reveal>

      {achievements?.items && achievements.items.length > 0 && (
        <section className="mt-16">
          <Reveal>
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Recognition
            </h2>
          </Reveal>
          <Stagger className="mt-5 grid gap-4 md:grid-cols-2">
            {achievements.items.map((a) => (
              <StaggerItem key={a.title}>
                <div className="glass flex items-start gap-3 rounded-2xl border border-glass-border p-5">
                  <span className="mt-0.5 inline-flex size-9 items-center justify-center rounded-full border border-glass-border text-[color:var(--neon)]">
                    <Sparkles className="size-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{a.year}</p>
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-muted-foreground">{a.detail}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {about?.values && about.values.length > 0 && (
        <section className="mt-16">
          <Reveal>
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              How we work
            </h2>
          </Reveal>
          <Stagger className="mt-5 grid gap-6 md:grid-cols-3">
            {about.values.map((v) => (
              <StaggerItem key={v.title}>
                <div className="glass h-full rounded-2xl border border-glass-border p-6 transition-all hover:neon-ring">
                  <h3 className="font-serif text-2xl tracking-tight">{v.title}</h3>
                  <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">{v.body}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <section id="contact" className="mt-20 grid gap-10 scroll-mt-24 md:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--neon)]">Contact</p>
            <h2 className="mt-2 font-serif text-4xl leading-tight tracking-tight">
              Let&apos;s <em className="italic">talk</em>.
            </h2>
            <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground">
              We&apos;re always open to collaborations, mentorship requests, speaking invitations, and kind feedback.
              We try to reply to every message.
            </p>
            <div className="mt-6 flex flex-col gap-2 text-sm">
              {contact?.email && (
                <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 hover:text-primary">
                  <Mail className="size-4" /> {contact.email}
                </a>
              )}
              {contact?.location && (
                <p className="inline-flex items-center gap-2 text-muted-foreground">
                  <MapPin className="size-4" /> {contact.location}
                </p>
              )}
            </div>
            <SocialIcons social={contact?.social} className="mt-5" />
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="glass rounded-2xl border border-glass-border p-6">
            <ContactForm />
          </div>
        </Reveal>
      </section>
    </div>
  )
}
