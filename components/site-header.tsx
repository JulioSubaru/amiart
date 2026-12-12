import Link from "next/link"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b bg-background/95 px-5 py-3 backdrop-blur">
      <Link href="/" aria-label="Amiart, início">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/logo.png" alt="Amiart" className="h-12 w-auto" />
      </Link>
      <nav className="flex items-center gap-5 text-sm font-semibold">
        <a href="/#pecas" className="hover:text-primary">Peças</a>
        <a href="/#contato" className="hover:text-primary">Contato</a>
        <Link href="/entrar" className="hover:text-primary">Entrar</Link>
      </nav>
    </header>
  )
}
