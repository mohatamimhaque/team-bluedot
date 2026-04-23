import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"

function env(key: string): string | undefined {
  const v = process.env[key]
  return v && v.length > 0 ? v : undefined
}

export function isR2Configured(): boolean {
  return Boolean(
    env("R2_ACCOUNT_ID") &&
      env("R2_ACCESS_KEY_ID") &&
      env("R2_SECRET_ACCESS_KEY") &&
      env("R2_BUCKET_NAME") &&
      env("R2_PUBLIC_URL"),
  )
}

function getClient() {
  const accountId = env("R2_ACCOUNT_ID")
  const accessKeyId = env("R2_ACCESS_KEY_ID")
  const secretAccessKey = env("R2_SECRET_ACCESS_KEY")
  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error("Cloudflare R2 is not configured. Please set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY.")
  }
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  })
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80)
}

export async function uploadToR2(
  file: { buffer: Buffer; contentType: string; name: string },
  opts: { folder?: string } = {},
): Promise<{ url: string; key: string }> {
  const client = getClient()
  const bucket = env("R2_BUCKET_NAME")!
  const publicBase = env("R2_PUBLIC_URL")!
  const ext = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "bin"
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "file"
  const key = `${opts.folder ? `${opts.folder}/` : ""}${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base}.${ext}`

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  )

  const url = `${publicBase.replace(/\/$/, "")}/${key}`
  return { url, key }
}

export async function deleteFromR2(key: string): Promise<void> {
  const client = getClient()
  const bucket = env("R2_BUCKET_NAME")!
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
}
