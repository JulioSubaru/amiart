import Link from "next/link"
import { ContaMenu } from "@/components/conta-menu"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/60 bg-background/90 px-5 py-2 lg:bg-background/70 lg:backdrop-blur-md">
      <Link href="/" aria-label="Amiart, início">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/logo-topo.webp" alt="Amiart" width={300} height={120} className="h-12 w-auto" />
      </Link>
      <nav className="flex items-center gap-5 text-sm font-semibold">
        <a href="/#pecas" className="hover:text-primary">Peças</a>
        <a href="/#contato" className="hover:text-primary">Contato</a>
        <ContaMenu />
      </nav>
    </header>
  )
}
