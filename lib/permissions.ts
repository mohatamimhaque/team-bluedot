import type { Member } from "@/lib/types"

/**
 * All fields a member CAN be allowed to edit from their self-service portal.
 * Anything not in this list is admin-only no matter what.
 *
 * Keys prefixed with `social_` map onto the `social` jsonb (e.g. `social_github`
 * → `member.social.github`).
 */
export type EditableFieldKey =
  | "photo_url"
  | "bio"
  | "description"
  | "education"
  | "extracurricular"
  | "interests"
  | "skills"
  | "title"
  | "affiliation"
  | "email"
  | "social_github"
  | "social_facebook"
  | "social_linkedin"
  | "social_youtube"
  | "social_twitter"
  | "social_scholar"
  | "social_website"
  | "social_orcid"
  | "social_telegram"
  | "social_whatsapp"

export type FieldDef = {
  key: EditableFieldKey
  label: string
  group: "Profile" | "About" | "Links"
  kind: "text" | "textarea" | "list" | "image" | "email"
  hint?: string
  placeholder?: string
  rows?: number
}

export const FIELD_DEFS: FieldDef[] = [
  { key: "photo_url", label: "Profile photo", group: "Profile", kind: "image" },
  { key: "title", label: "Title", group: "Profile", kind: "text", hint: "e.g. Undergraduate researcher" },
  { key: "affiliation", label: "Affiliation", group: "Profile", kind: "text", hint: "School or institution" },
  { key: "email", label: "Public email", group: "Profile", kind: "email" },
  { key: "bio", label: "Short bio", group: "About", kind: "textarea", rows: 3, hint: "One line, plain text." },
  {
    key: "description",
    label: "Description",
    group: "About",
    kind: "textarea",
    rows: 8,
    hint: "Markdown supported.",
    placeholder: "## About me\n\nI'm a…",
  },
  {
    key: "education",
    label: "Education",
    group: "About",
    kind: "textarea",
    rows: 6,
    hint: "Markdown list recommended.",
  },
  {
    key: "extracurricular",
    label: "Extracurricular",
    group: "About",
    kind: "textarea",
    rows: 6,
    hint: "Markdown list recommended.",
  },
  { key: "interests", label: "Interests", group: "About", kind: "list", hint: "Comma separated" },
  { key: "skills", label: "Skills", group: "About", kind: "list", hint: "Comma separated" },
  { key: "social_github", label: "GitHub", group: "Links", kind: "text" },
  { key: "social_linkedin", label: "LinkedIn", group: "Links", kind: "text" },
  { key: "social_facebook", label: "Facebook", group: "Links", kind: "text" },
  { key: "social_twitter", label: "X / Twitter", group: "Links", kind: "text" },
  { key: "social_youtube", label: "YouTube", group: "Links", kind: "text" },
  { key: "social_telegram", label: "Telegram", group: "Links", kind: "text", hint: "Handle or URL" },
  { key: "social_whatsapp", label: "WhatsApp", group: "Links", kind: "text", hint: "Phone with country code" },
  { key: "social_scholar", label: "Google Scholar", group: "Links", kind: "text" },
  { key: "social_orcid", label: "ORCID", group: "Links", kind: "text" },
  { key: "social_website", label: "Personal website", group: "Links", kind: "text" },
]

export const ALL_FIELD_KEYS = FIELD_DEFS.map((f) => f.key)

const DEFAULT_ALLOWED: EditableFieldKey[] = [
  "photo_url",
  "bio",
  "description",
  "education",
  "extracurricular",
  "interests",
  "skills",
  "title",
  "affiliation",
  "social_github",
  "social_facebook",
  "social_linkedin",
  "social_youtube",
  "social_twitter",
  "social_scholar",
  "social_website",
  "social_orcid",
  "social_telegram",
  "social_whatsapp",
]

export function normalizeAllowed(input: unknown): EditableFieldKey[] {
  if (!Array.isArray(input)) return DEFAULT_ALLOWED
  const set = new Set<EditableFieldKey>()
  for (const v of input) {
    if (typeof v === "string" && (ALL_FIELD_KEYS as string[]).includes(v)) {
      set.add(v as EditableFieldKey)
    }
  }
  return Array.from(set)
}

/**
 * Per-member override > global allowlist. Returns the set a member may edit.
 */
export function getEffectiveEditableFields(
  member: Pick<Member, "editable_fields"> & { editable_fields?: unknown },
  globalAllowed: EditableFieldKey[],
): EditableFieldKey[] {
  const override = (member as any).editable_fields
  if (override === null || override === undefined) return globalAllowed
  if (Array.isArray(override)) return normalizeAllowed(override)
  if (typeof override === "object" && Array.isArray((override as any).allowed)) {
    return normalizeAllowed((override as any).allowed)
  }
  return globalAllowed
}

export function groupFields(keys: EditableFieldKey[]): Record<FieldDef["group"], FieldDef[]> {
  const out: Record<FieldDef["group"], FieldDef[]> = { Profile: [], About: [], Links: [] }
  for (const def of FIELD_DEFS) if (keys.includes(def.key)) out[def.group].push(def)
  return out
}
