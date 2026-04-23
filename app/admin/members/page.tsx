import Link from "next/link"
import { Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { MemberAvatar } from "@/components/member-avatar"
import { DeleteMemberButton } from "./delete-button"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import type { Member } from "@/lib/types"

export const metadata = { title: "Members — Admin" }

export default async function AdminMembersPage() {
  const supabase = await createClient()
  const { data } = await supabase.from("members").select("*").order("sort_order", { ascending: true })
  const members = (data ?? []) as Member[]

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Content"
        title="Team members"
        description="Add, edit, and reorder the people on your site."
        action={
          <Button asChild>
            <Link href="/admin/members/new">
              <Plus className="mr-1 h-4 w-4" /> New member
            </Link>
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
        {members.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No members yet — create the first one.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-4 p-4 hover:bg-secondary/40">
                <MemberAvatar member={m} className="h-12 w-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/members/${m.id}`} className="truncate font-medium hover:text-accent">
                      {m.full_name}
                    </Link>
                    {!m.is_active && (
                      <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                        Inactive
                      </span>
                    )}
                    {m.is_public === false && (
                      <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {m.role}
                    {m.title ? ` · ${m.title}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" size="sm" className="bg-transparent">
                    <Link href={`/admin/members/${m.id}`}>Edit</Link>
                  </Button>
                  <DeleteMemberButton id={m.id} name={m.full_name} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
