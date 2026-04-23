import { cn } from "@/lib/utils"

export function BlueDotMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-block rounded-full bg-primary",
        "shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_25%,transparent)]",
        className,
      )}
    >
      <span
        className="absolute inset-1/4 rounded-full bg-accent"
        style={{ boxShadow: "0 0 12px 1px color-mix(in oklab, var(--accent) 70%, transparent)" }}
      />
    </span>
  )
}
