import Link from "next/link"
import { Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { AdminDeleteButton } from "@/components/admin/admin-delete-button"
import { deleteEvent } from "./actions"
import { formatEventDate } from "@/lib/format"
import type { EventItem } from "@/lib/types"

export const metadata = { title: "Events — Admin" }

export default async function AdminEventsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from("events").select("*").order("starts_at", { ascending: false })
  const events = (data ?? []) as EventItem[]

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Content"
        title="Events"
        description="Workshops, open houses, and conferences."
        action={
          <Button asChild>
            <Link href="/admin/events/new">
              <Plus className="mr-1 h-4 w-4" /> New event
            </Link>
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
        {events.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No events yet.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {events.map((e) => (
              <li key={e.id} className="flex items-center gap-4 p-4 hover:bg-secondary/40">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/events/${e.id}`} className="truncate font-medium hover:text-accent">
                      {e.title}
                    </Link>
                    <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {e.type ?? "event"}
                    </span>
                    {e.is_featured && (
                      <span className="rounded-full border border-accent/40 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-accent">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {formatEventDate(e.starts_at, e.ends_at)} {e.location ? `· ${e.location}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" size="sm" className="bg-transparent">
                    <Link href={`/admin/events/${e.id}`}>Edit</Link>
                  </Button>
                  <AdminDeleteButton label={e.title} id={e.id} action={deleteEvent} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
