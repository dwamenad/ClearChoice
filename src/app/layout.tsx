import type { Metadata } from "next"
import { IBM_Plex_Mono, Manrope, Newsreader } from "next/font/google"

import "./globals.css"

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
})

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
})

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
})

export const metadata: Metadata = {
  title: {
    default: "ClearChoice",
    template: "%s | ClearChoice",
  },
  description:
    "A private decision-support layer that models your life in context and evaluates future choices against stability, capacity, and hidden downstream risk.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`dark ${manrope.variable} ${newsreader.variable} ${ibmPlexMono.variable} min-h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  )
}
