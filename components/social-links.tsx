import {
  Facebook,
  Github,
  Globe,
  Linkedin,
  BookOpen,
  MessageCircle,
  Phone,
  Send,
  Twitter,
  Youtube,
} from "lucide-react"
import type { SocialLinks } from "@/lib/types"
import { cn } from "@/lib/utils"

const PLATFORMS = [
  { key: "github", label: "GitHub", Icon: Github },
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "twitter", label: "Twitter", Icon: Twitter },
  { key: "x", label: "X", Icon: Twitter },
  { key: "youtube", label: "YouTube", Icon: Youtube },
  { key: "telegram", label: "Telegram", Icon: Send },
  { key: "whatsapp", label: "WhatsApp", Icon: MessageCircle },
  { key: "scholar", label: "Google Scholar", Icon: BookOpen },
  { key: "orcid", label: "ORCID", Icon: BookOpen },
  { key: "website", label: "Website", Icon: Globe },
] as const

type PlatformKey = (typeof PLATFORMS)[number]["key"]

function normalize(key: PlatformKey, value: string) {
  if (!value) return value
  const isUrl = /^https?:\/\//i.test(value)
  if (key === "whatsapp") {
    if (isUrl) return value
    const digits = value.replace(/[^0-9+]/g, "")
    return `https://wa.me/${digits.replace(/^\+/, "")}`
  }
  if (key === "telegram" && !isUrl) {
    const handle = value.replace(/^@/, "")
    return `https://t.me/${handle}`
  }
  if (!isUrl) return `https://${value}`
  return value
}

export function SocialIcons({
  social,
  className,
  variant = "glass",
}: {
  social: SocialLinks | null | undefined
  className?: string
  variant?: "glass" | "plain"
}) {
  if (!social) return null
  const entries = PLATFORMS.filter((p) => {
    const v = (social as Record<string, string | undefined>)[p.key]
    return typeof v === "string" && v.trim().length > 0
  })
  if (entries.length === 0) return null

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {entries.map(({ key, label, Icon }) => {
        const raw = (social as Record<string, string>)[key]!
        const href = normalize(key, raw)
        const isPhone = key === "whatsapp"
        return (
          <li key={key}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-full transition-colors hover:text-primary",
                variant === "glass"
                  ? "glass border border-glass-border"
                  : "border border-border bg-background/50",
              )}
            >
              {isPhone ? <Phone className="size-4" /> : <Icon className="size-4" />}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
