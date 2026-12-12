import type { Metadata } from "next"
import { Nunito } from "next/font/google"
import "./globals.css"
import { SiteHeader } from "@/components/site-header"
import { Notificacoes } from "@/components/notificacoes"

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" })

export const metadata: Metadata = {
  title: "Amiart — Amigurumis feitos à mão",
  description: "Amigurumis de crochê feitos à mão no ateliê Amiart.",
  icons: { icon: "/img/logo.png" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={nunito.variable}>
      <body className="min-h-screen font-sans">
        {/* Fundo fixo (o conteúdo rola por cima) */}
        <div aria-hidden="true" className="fundo-fofo">
          <div className="fundo-manchas" />
          <div className="fundo-pontos" />
        </div>
        <SiteHeader />
        {children}
        <Notificacoes />
      </body>
    </html>
  )
}
