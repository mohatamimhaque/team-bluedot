import Image from "next/image"
import { getAbout, getContact } from "@/lib/queries"
import { ContactForm } from "@/components/contact-form"
import { Mail, MapPin } from "lucide-react"

export const metadata = {
  title: "About",
  description: "About the BlueDot collective — values, ways of working, and how to reach us.",
}

export default async function AboutPage() {
  const [about, contact] = await Promise.all([getAbout(), getContact()])

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-16 md:px-6 md:py-24">
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">About</p>
        <h1 className="mt-2 font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
          {about?.headline ?? "We are BlueDot."}
        </h1>
        <p className="mt-5 text-pretty text-lg leading-relaxed text-muted-foreground">
          {about?.body}
        </p>
      </header>

      <div className="relative mt-12 aspect-[16/8] w-full overflow-hidden rounded-xl border border-border/70 bg-secondary">
        <Image
          src="/about-team.jpg"
          alt="A BlueDot research workspace"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 900px"
        />
      </div>

      {about?.values && about.values.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">How we work</h2>
          <div className="mt-5 grid gap-6 md:grid-cols-3">
            {about.values.map((v) => (
              <div key={v.title} className="rounded-xl border border-border/70 bg-card p-6">
                <h3 className="font-serif text-2xl tracking-tight">{v.title}</h3>
                <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">{v.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="contact" className="mt-20 scroll-mt-24 grid gap-10 md:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Contact</p>
          <h2 className="mt-2 font-serif text-4xl leading-tight tracking-tight">Let&apos;s talk.</h2>
          <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground">
            We&apos;re always open to new collaborations, student questions, and speaking invitations. We try to reply
            to every message.
          </p>
          <div className="mt-6 flex flex-col gap-2 text-sm">
            {contact?.email && (
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 hover:text-accent">
                <Mail className="h-4 w-4" /> {contact.email}
              </a>
            )}
            {contact?.location && (
              <p className="inline-flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" /> {contact.location}
              </p>
            )}
          </div>
        </div>
        <div>
          <ContactForm />
        </div>
      </section>
    </div>
  )
}
