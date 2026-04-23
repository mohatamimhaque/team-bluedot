import "server-only"
import { createClient } from "@supabase/supabase-js"

/**
 * Service-role client. NEVER import this from a Client Component
 * or expose it to the browser. Used only in Server Actions /
 * Route Handlers that need privileged auth admin operations.
 */
let _admin: ReturnType<typeof createClient> | null = null
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY / SUPABASE_URL are not set")
  }
  if (_admin) return _admin
  _admin = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  return _admin
}

export function isAdminClientConfigured() {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
}
