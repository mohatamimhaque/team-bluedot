/**
 * Detect Next.js framework errors thrown inside Server Actions so we don't
 * accidentally swallow them when calling server actions from a client
 * `useTransition` wrapped in a try/catch.
 *
 * - `redirect()` throws an error with digest starting with `NEXT_REDIRECT`.
 * - `notFound()` throws an error with digest equal to `NEXT_NOT_FOUND`.
 *
 * These errors must be re-thrown so Next can handle navigation / 404.
 */
export function isNextControlFlowError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false
  const digest = (err as { digest?: unknown }).digest
  if (typeof digest !== "string") return false
  return digest.startsWith("NEXT_REDIRECT") || digest === "NEXT_NOT_FOUND"
}
