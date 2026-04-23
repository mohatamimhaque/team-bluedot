"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Send, Loader2 } from "lucide-react"

export function ContactForm() {
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    setPending(true)
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          subject: fd.get("subject"),
          message: fd.get("message"),
        }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error ?? "Could not send message")
      }
      toast.success("Message sent. We'll be in touch.")
      form.reset()
      setSent(true)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send message")
    } finally {
      setPending(false)
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-accent/40 bg-accent/5 p-8 text-center">
        <h3 className="font-serif text-2xl tracking-tight">Thanks for reaching out.</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          We&apos;ll get back to you as soon as we can.
        </p>
        <Button variant="outline" className="mt-4 bg-transparent" onClick={() => setSent(false)}>
          Send another
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="rounded-xl border border-border/70 bg-card p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required placeholder="Your name" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@example.com" />
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-1.5">
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" name="subject" placeholder="What's this about?" />
      </div>
      <div className="mt-4 flex flex-col gap-1.5">
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" required rows={5} placeholder="Tell us a bit about what you have in mind." />
      </div>
      <div className="mt-5 flex items-center justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Send className="mr-1 h-4 w-4" />}
          {pending ? "Sending" : "Send message"}
        </Button>
      </div>
    </form>
  )
}
