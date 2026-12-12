"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { SantaHatAvatar } from "@/components/ui/santa-hat-avatar"
import { useConta, perfilCompleto } from "@/lib/conta"
import { supabase } from "@/lib/supabase"
import { notificar } from "@/lib/notificar"

// Gorro só na época de Natal (dezembro até 6 de janeiro)
function epocaDeNatal(d = new Date()) {
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6)
}

// Parte do topo que muda com a conta: "Entrar" ou o avatar com menu.
export function ContaMenu() {
  const conta = useConta()
  const router = useRouter()
  const [aberto, setAberto] = useState(false)
  const [natal, setNatal] = useState(false)
  const [admin, setAdmin] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)

  useEffect(() => setNatal(epocaDeNatal()), [])

  // Mostra o link do painel só para a conta do ateliê
  useEffect(() => {
    if (conta.estado !== "logado" || !supabase) { setAdmin(false); return }
    supabase.rpc("eh_admin").then(({ data, error }) => setAdmin(!error && data === true))
  }, [conta.estado])

  useEffect(() => {
    if (!aberto) return
    const fora = (e: PointerEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false) }
    document.addEventListener("pointerdown", fora)
    document.addEventListener("keydown", esc)
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", esc) }
  }, [aberto])

  if (conta.estado === "carregando") return <span className="inline-block h-10 w-10" aria-hidden="true" />
  if (conta.estado === "deslogado") {
    return (
      <Link href="/entrar" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
        Entrar
      </Link>
    )
  }

  const perfil = conta.perfil
  // Primeiro nome com inicial maiúscula (ex.: "maria clara" → "Maria")
  const primeiro = perfil?.nome?.trim().split(/\s+/)[0]
  const nome = primeiro ? primeiro.charAt(0).toLocaleUpperCase("pt-BR") + primeiro.slice(1) : (perfil?.username ?? "Minha conta")
  const inicial = (perfil?.nome ?? perfil?.username ?? "?").charAt(0).toUpperCase()

  async function sair() {
    setAberto(false)
    await supabase?.auth.signOut()
    notificar("Você saiu da sua conta.", "info")
    router.push("/")
  }

  return (
    <div ref={caixa} className="relative">
      <button type="button" onClick={() => setAberto(a => !a)} aria-haspopup="menu" aria-expanded={aberto}
        aria-label={`Menu da conta de ${nome}`} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-muted">
        <SantaHatAvatar hat="/img/gorro.svg" size={36} wearing={natal} delay={400} tail={false} hatRotate={-4}>
          <span className="flex h-full w-full items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {inicial}
          </span>
        </SantaHatAvatar>
        <span className="hidden text-sm font-semibold sm:inline">{nome}</span>
      </button>

      {aberto && (
        <div role="menu" className="absolute right-0 top-full z-20 mt-2 w-56 rounded-xl border bg-card p-2 shadow-lg">
          <div className="border-b px-3 pb-2 pt-1 text-sm">
            <b className="block">{perfil?.nome ?? nome}</b>
            {perfil?.username && <span className="text-muted-foreground">@{perfil.username}</span>}
          </div>
          {!perfilCompleto(perfil) && (
            <p className="px-3 pt-2 text-xs text-amber-700">Complete seus dados para encomendar.</p>
          )}
          <Link role="menuitem" href="/perfil" onClick={() => setAberto(false)} className="mt-1 block rounded-lg px-3 py-2 text-sm hover:bg-muted">
            Meus dados
          </Link>
          {admin && (
            <Link role="menuitem" href="/admin" onClick={() => setAberto(false)} className="block rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-muted">
              Organizar coleções
            </Link>
          )}
          <button role="menuitem" type="button" onClick={sair} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-muted">
            Sair
          </button>
        </div>
      )}
    </div>
  )
}
