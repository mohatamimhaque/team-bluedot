import { cn } from "@/lib/utils"

export function BlueDotMark({
  className,
  animated = false,
}: {
  className?: string
  animated?: boolean
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-2.5 shrink-0 rounded-full bg-[color:var(--neon)]",
        "shadow-[0_0_14px_color-mix(in_oklch,var(--neon)_70%,transparent)]",
        className,
      )}
    >
      {animated && (
        <span className="absolute inset-0 animate-ping rounded-full bg-[color:var(--neon)] opacity-50" />
      )}
    </span>
  )
}
