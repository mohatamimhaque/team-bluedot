import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function AuthErrorPage() {
  return (
    <div className="w-full max-w-sm">
      <Card className="border-border/70">
        <CardHeader>
          <CardTitle className="font-serif text-2xl tracking-tight">Something went wrong</CardTitle>
          <CardDescription>
            We couldn&apos;t finish signing you in. The link may have expired. Please try again.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full">
            <Link href="/auth/login">Back to sign in</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
