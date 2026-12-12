"use client"

import { Suspense, useState, type FormEvent } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { erroAuth, emailValido } from "@/lib/seguranca"

function Formulario() {
  const router = useRouter()
  const params = useSearchParams()
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [msg, setMsg] = useState("")
  const [enviando, setEnviando] = useState(false)

  async function entrar(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setEnviando(true)
    setMsg("Entrando…")
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: senha })
    setEnviando(false)
    if (error) { setMsg(erroAuth(error)); return }
    const { data: usuario } = await supabase.rpc("meu_username")
    // Só volta para páginas internas (evita redirecionar para outro site)
    const voltar = params.get("voltar") ?? ""
    const destino = /^\/[a-z0-9-]+$/i.test(voltar) ? voltar : "/"
    router.push(usuario ? destino : "/cadastro")
  }

  if (!supabase) return <p className="p-6">Site ainda não conectado ao Supabase (variáveis de ambiente).</p>

  return (
    <form onSubmit={entrar} className="space-y-4" noValidate>
      <h1 className="text-2xl font-bold">Entrar</h1>
      <label className="block text-sm font-semibold">Email
        <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}
          className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-normal" />
      </label>
      <label className="block text-sm font-semibold">Senha
        <input type="password" required autoComplete="current-password" maxLength={72} value={senha} onChange={e => setSenha(e.target.value)}
          className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-normal" />
      </label>
      <button type="submit" disabled={enviando || !emailValido(email) || !senha}
        className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">
        Entrar
      </button>
      <p role="status" aria-live="polite" className="min-h-5 text-sm">{msg}</p>
      <p className="text-center text-sm">Ainda não tem conta? <a href="/cadastro" className="underline">Criar conta</a></p>
    </form>
  )
}

export default function EntrarPage() {
  return (
    <main className="mx-auto my-8 max-w-md rounded-2xl border bg-card p-6">
      <Suspense fallback={<p>Carregando…</p>}>
        <Formulario />
      </Suspense>
    </main>
  )
}
