export function formatEventDate(startsAt: string, endsAt?: string | null) {
  const start = new Date(startsAt)
  const end = endsAt ? new Date(endsAt) : null
  const sameDay =
    end && start.toDateString() === end.toDateString()

  const dateFmt: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }
  const timeFmt: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" }

  if (!end) {
    return `${start.toLocaleDateString("en", dateFmt)} · ${start.toLocaleTimeString("en", timeFmt)}`
  }
  if (sameDay) {
    return `${start.toLocaleDateString("en", dateFmt)} · ${start.toLocaleTimeString("en", timeFmt)}–${end.toLocaleTimeString("en", timeFmt)}`
  }
  return `${start.toLocaleDateString("en", dateFmt)} → ${end.toLocaleDateString("en", dateFmt)}`
}

export function formatDate(d: string | Date) {
  const date = typeof d === "string" ? new Date(d) : d
  return date.toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" })
}

export function formatShortDate(d: string | Date) {
  const date = typeof d === "string" ? new Date(d) : d
  return date.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })
}
