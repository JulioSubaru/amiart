"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { lerCarrinho, ouvirCarrinho, totalItens } from "@/lib/carrinho"

function useContadorCarrinho() {
  // Snapshot em texto para evitar loop de renderização
  return useSyncExternalStore(
    ouvirCarrinho,
    () => String(totalItens(lerCarrinho())),
    () => "0",
  )
}

export function SiteHeader() {
  const total = useContadorCarrinho()
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b bg-background/95 px-5 py-3 backdrop-blur">
      <Link href="/" aria-label="Amiart, início">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/logo.png" alt="Amiart" className="h-12 w-auto" />
      </Link>
      <nav className="flex gap-5 text-sm font-semibold">
        <a href="/#historia" className="hover:text-primary">História</a>
        <a href="/#pecas" className="hover:text-primary">Peças</a>
        <a href="/#contato" className="hover:text-primary">Contato</a>
      </nav>
      <div className="flex items-center gap-4 text-sm font-semibold">
        <Link href="/entrar" className="hover:text-primary">Entrar</Link>
        <Link href="/carrinho" className="rounded-full bg-primary px-4 py-2 text-primary-foreground">
          Carrinho ({total})
        </Link>
      </div>
    </header>
  )
}
