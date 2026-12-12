"use client"

import { useEffect, useState } from "react"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"

export type Perfil = {
  username: string | null
  nome: string | null
  nascimento: string | null // AAAA-MM-DD
  cidade: string | null
  telefone: string | null
}

export type Conta =
  | { estado: "carregando" }
  | { estado: "deslogado" }
  | { estado: "logado"; session: Session; perfil: Perfil | null }

const EVENTO = "amiart:conta"

// Avise o site de que o perfil mudou (ex.: depois de salvar os dados)
export function contaMudou() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENTO))
}

export function perfilCompleto(p: Perfil | null): p is Perfil & { username: string; nome: string; nascimento: string; cidade: string } {
  return Boolean(p?.username && p.nome && p.nascimento && p.cidade)
}

export function idade(nascimento: string, hoje = new Date()) {
  const [a, m, d] = nascimento.split("-").map(Number)
  let anos = hoje.getFullYear() - a
  if (hoje.getMonth() + 1 < m || (hoje.getMonth() + 1 === m && hoje.getDate() < d)) anos--
  return anos
}

async function carregar(): Promise<Conta> {
  if (!supabase) return { estado: "deslogado" }
  const { data } = await supabase.auth.getSession()
  if (!data.session) return { estado: "deslogado" }
  const { data: perfil, error } = await supabase.rpc("meu_perfil")
  if (error) {
    // perfil.sql ainda não foi rodado: cai para o username
    const { data: username } = await supabase.rpc("meu_username")
    return { estado: "logado", session: data.session, perfil: username ? { username, nome: null, nascimento: null, cidade: null, telefone: null } : null }
  }
  return { estado: "logado", session: data.session, perfil: (perfil as Perfil | null) ?? null }
}

// Estado da conta (sessão + perfil), atualizado ao entrar, sair ou salvar dados
export function useConta() {
  const [conta, setConta] = useState<Conta>({ estado: "carregando" })

  useEffect(() => {
    let vivo = true
    const atualizar = () => carregar().then(c => { if (vivo) setConta(c) })
    atualizar()
    const sub = supabase?.auth.onAuthStateChange(evento => {
      if (evento === "SIGNED_IN" || evento === "SIGNED_OUT" || evento === "USER_UPDATED") atualizar()
    })
    window.addEventListener(EVENTO, atualizar)
    return () => {
      vivo = false
      sub?.data.subscription.unsubscribe()
      window.removeEventListener(EVENTO, atualizar)
    }
  }, [])

  return conta
}
