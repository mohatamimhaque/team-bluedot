import { notFound } from "next/navigation"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { NewsLinkForm } from "@/components/admin/news-link-form"
import { getNewsLinkById } from "@/lib/queries"
import { updateNewsLink } from "../actions"

export const metadata = { title: "Edit news link — Admin" }

export default async function EditNewsLinkPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const link = await getNewsLinkById(id)
  if (!link) notFound()

  async function action(fd: FormData) {
    "use server"
    await updateNewsLink(id, fd)
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        eyebrow="News links"
        title={link.title}
        description="Update the details or toggle visibility."
        backHref="/admin/news-links"
      />
      <NewsLinkForm link={link} action={action} />
    </div>
  )
}
