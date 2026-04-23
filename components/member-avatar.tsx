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
          "relative aspect-square overflow-hidden rounded-full border border-glass-border bg-secondary",
          "transition-all duration-300 group-hover:neon-ring",
          className,
        )}
      >
        <Image
          src={member.photo_url}
          alt={member.full_name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 40vw, 240px"
        />
      </div>
    )
  }
  return (
    <div
      className={cn(
        "flex aspect-square items-center justify-center rounded-full border border-glass-border glass",
        "font-serif text-2xl text-foreground/80 transition-all duration-300 group-hover:neon-ring",
        className,
      )}
      aria-hidden="true"
    >
      {initials(member.full_name)}
    </div>
  )
}
