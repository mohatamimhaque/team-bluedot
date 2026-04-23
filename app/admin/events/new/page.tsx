import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { EventForm } from "@/components/admin/event-form"
import { createEvent } from "../actions"

export const metadata = { title: "New event — Admin" }

export default function NewEventPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to events
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">New event</h1>
      </div>
      <EventForm action={createEvent} />
    </div>
  )
}
