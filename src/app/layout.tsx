import type { Metadata, Viewport } from "next"
import { cookies } from "next/headers"
import { IBM_Plex_Mono, Manrope, Newsreader } from "next/font/google"
import Script from "next/script"

import { PwaBoot } from "@/components/pwa-boot"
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
  applicationName: "ClearChoice",
  title: {
    default: "ClearChoice",
    template: "%s | ClearChoice",
  },
  description:
    "A private decision-support layer that models your life in context and evaluates future choices against stability, capacity, and hidden downstream risk.",
  manifest: "/manifest.webmanifest",
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ClearChoice",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090d13",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const cookieStore = await cookies()
  const theme = cookieStore.get("clearchoice-theme")?.value === "light" ? "light" : "dark"

  return (
    <html
      lang="en"
      className={`${theme} ${manrope.variable} ${newsreader.variable} ${ibmPlexMono.variable} min-h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full bg-background font-sans text-foreground"
        suppressHydrationWarning
      >
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  var stored = localStorage.getItem("clearchoice-theme");
                  var theme = stored === "light" || stored === "dark" ? stored : "${theme}";
                  var root = document.documentElement;
                  root.classList.remove("light", "dark");
                  root.classList.add(theme);
                  root.style.colorScheme = theme;
                } catch (error) {}
              })();
            `,
          }}
        />
        <PwaBoot />
        {children}
      </body>
    </html>
  )
}
