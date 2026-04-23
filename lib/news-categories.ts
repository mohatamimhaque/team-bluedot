export const NEWS_CATEGORIES = [
  { value: "announcement", label: "Announcement" },
  { value: "achievement", label: "Achievement" },
  { value: "release", label: "Release" },
  { value: "opportunity", label: "Opportunity" },
  { value: "update", label: "Update" },
] as const

export type NewsCategoryValue = (typeof NEWS_CATEGORIES)[number]["value"]

export function newsCategoryLabel(value: string | null | undefined) {
  if (!value) return null
  return NEWS_CATEGORIES.find((c) => c.value === value)?.label ?? value
}
