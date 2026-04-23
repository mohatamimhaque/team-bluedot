import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "next-themes"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://teambluedot.com"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BlueDot — A small team with big dreams",
    template: "%s · BlueDot",
  },
  description:
    "BlueDot is a student-led team from Bangladesh building practical technology for agriculture, climate, and community. NASA Space Apps Challenge 2025 Global Nominee. Top 50 MillionX.",
  keywords: [
    "Team BlueDot",
    "BlueDot",
    "NASA Space Apps",
    "Bangladesh",
    "agriculture tech",
    "SmartChashi",
    "RootSource",
    "crop disease detection",
    "student team",
    "open source",
  ],
  authors: [{ name: "Team BlueDot" }],
  generator: "v0.app",
  openGraph: {
    title: "BlueDot — A small team with big dreams",
    description:
      "Student-led team from Bangladesh building open, practical tech for agriculture, climate, and community.",
    type: "website",
    url: siteUrl,
    siteName: "Team BlueDot",
    images: [{ url: "/og-bluedot.jpg", width: 1200, height: 630, alt: "Team BlueDot" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Team BlueDot",
    description:
      "A small team with big dreams — a student-led team from Bangladesh building open, practical technology.",
    images: ["/og-bluedot.jpg"],
  },
  alternates: { canonical: "/" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f8ff" },
    { media: "(prefers-color-scheme: dark)", color: "#070a14" },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
    >
      <body className="min-h-svh bg-background font-sans text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
