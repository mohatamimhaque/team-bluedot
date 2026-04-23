import { createClient } from "@/lib/supabase/server"
import { AdminDeleteButton } from "@/components/admin/admin-delete-button"
import { MessageReadToggle } from "@/components/admin/message-read-toggle"
import { formatDate } from "@/lib/format"
import { setMessageRead, deleteMessage } from "./actions"

export const metadata = { title: "Messages — Admin" }

export default async function AdminMessagesPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })

  const messages = data ?? []

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">Inbox</p>
        <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">Messages</h1>
        <p className="mt-2 text-sm text-muted-foreground">Inbound messages from the public contact form.</p>
      </header>

      {messages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 p-10 text-center text-sm text-muted-foreground">
          No messages yet.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {messages.map((m) => (
            <article
              key={m.id}
              className={
                m.is_read
                  ? "rounded-xl border border-border/70 bg-card p-5"
                  : "rounded-xl border border-accent/40 bg-accent/5 p-5"
              }
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-serif text-xl leading-tight tracking-tight">
                    {m.subject || "(no subject)"}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{m.name}</span> ·{" "}
                    <a href={`mailto:${m.email}`} className="hover:text-accent">
                      {m.email}
                    </a>{" "}
                    · {formatDate(m.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <MessageReadToggle id={m.id} initialRead={m.is_read} action={setMessageRead} />
                  <AdminDeleteButton id={m.id} label="this message" action={deleteMessage} variant="text" />
                </div>
              </header>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">{m.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
