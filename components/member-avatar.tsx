import Image from "next/image"
import type { Member } from "@/lib/types"
import { cn } from "@/lib/utils"

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}

export function MemberAvatar({
  member,
  className,
}: {
  member: Pick<Member, "full_name" | "photo_url">
  className?: string
}) {
  if (member.photo_url) {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-full border border-border/70 bg-secondary",
          className,
        )}
      >
        <Image
          src={member.photo_url || "/placeholder.svg"}
          alt={member.full_name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 33vw, 200px"
        />
      </div>
    )
  }
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full border border-border/70 bg-gradient-to-br from-secondary to-accent/20 font-serif text-2xl text-foreground/70",
        className,
      )}
      aria-hidden="true"
    >
      {initials(member.full_name)}
    </div>
  )
}
