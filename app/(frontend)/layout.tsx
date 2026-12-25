import "@/app/globals.css"
import { Analytics } from "@vercel/analytics/next"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { AppSidebar } from "@/components/app-sidebar"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { SidebarInset } from "@/components/ui/sidebar"
import { SIDEBAR_STATE_SCRIPT } from "@/lib/sidebarState"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "VM i tress",
  description: "VM i tress (på Vaksdal)",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="no" suppressHydrationWarning>
      <body className={`${inter.className} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AppSidebar collapsible="icon" variant="inset" />
          <script
            // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed string, no user input
            dangerouslySetInnerHTML={{ __html: SIDEBAR_STATE_SCRIPT }}
          />
          <SidebarInset>
            <div className="flex flex-1 flex-col">
              <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 md:gap-6">{children}</div>
              </div>
            </div>
          </SidebarInset>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
