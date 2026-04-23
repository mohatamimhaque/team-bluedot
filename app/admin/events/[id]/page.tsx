import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { EventForm } from "@/components/admin/event-form"
import { updateEvent } from "../actions"
import type { EventItem } from "@/lib/types"

type Params = Promise<{ id: string }>

export const metadata = { title: "Edit event — Admin" }

export default async function EditEventPage({ params }: { params: Params }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from("events").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  const event = data as EventItem
  const action = updateEvent.bind(null, id)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to events
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight md:text-4xl">{event.title}</h1>
      </div>
      <EventForm event={event} action={action} />
    </div>
  )
}
