"use client"

import { useTransition, useState } from "react"
import { Loader2, Check, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function MessageReadToggle({
  id,
  initialRead,
  action,
}: {
  id: string
  initialRead: boolean
  action: (id: string, isRead: boolean) => Promise<void>
}) {
  const [pending, start] = useTransition()
  const [read, setRead] = useState(initialRead)

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="bg-transparent"
      disabled={pending}
      onClick={() => {
        const next = !read
        start(async () => {
          try {
            await action(id, next)
            setRead(next)
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Could not update")
          }
        })
      }}
    >
      {pending ? (
        <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
      ) : read ? (
        <Mail className="mr-1 h-3.5 w-3.5" />
      ) : (
        <Check className="mr-1 h-3.5 w-3.5" />
      )}
      {read ? "Mark unread" : "Mark read"}
    </Button>
  )
}
