import type { ReactNode } from "react"

export function FormCard({
  title,
  description,
  children,
}: {
  title?: string
  description?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col divide-y divide-border/60 rounded-xl border border-border/70 bg-card">
      {title && (
        <header className="flex flex-col gap-1 p-6">
          <h2 className="font-serif text-xl tracking-tight">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </header>
      )}
      {children}
    </div>
  )
}

export function FormSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="grid gap-5 p-6 md:grid-cols-[220px_1fr] md:gap-8">
      <div>
        <h3 className="font-serif text-lg tracking-tight">{title}</h3>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}
