import type { Metadata } from "next"
import "./globals.css"
import { SiteHeader } from "@/components/site-header"
import { Notificacoes } from "@/components/notificacoes"

export const metadata: Metadata = {
  title: "Amiart — Amigurumis feitos à mão",
  description: "Amigurumis de crochê feitos à mão no ateliê Amiart.",
  icons: { icon: "/img/logo.png" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen">
        <SiteHeader />
        {children}
        <Notificacoes />
      </body>
    </html>
  )
}
