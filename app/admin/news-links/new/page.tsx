import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { NewsLinkForm } from "@/components/admin/news-link-form"
import { createNewsLink } from "../actions"

export const metadata = { title: "Add news link — Admin" }

export default function NewNewsLinkPage() {
  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        eyebrow="News links"
        title="Add link"
        description="Share an external article, press mention, or media feature about the team."
        backHref="/admin/news-links"
      />
      <NewsLinkForm action={createNewsLink} />
    </div>
  )
}
