"use client"

import { useEffect, useState, type FormEvent } from "react"
import { supabase } from "@/lib/supabase"
import { REGRAS_SENHA, senhaForte, emailValido, limparUsername, problemaUsername, erroAuth } from "@/lib/seguranca"

type Etapa = "carregando" | "email" | "usuario" | "pronto" | "naoConfigurado"

const MENSAGENS_USUARIO: Record<string, string> = {
  formato: "Use só letras, números, ponto e _ (de 3 a 30).",
  reservado: "Esse usuário é reservado. Escolha outro.",
  em_uso: "Esse usuário já é de outra conta.",
  muitas_tentativas: "Muitas tentativas nesta hora. Tente mais tarde.",
  nao_logado: "Sua sessão expirou. Entre de novo.",
}

export default function CadastroPage() {
  const [etapa, setEtapa] = useState<Etapa>("carregando")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [confirma, setConfirma] = useState("")
  const [mostrar, setMostrar] = useState(false)
  const [msgEmail, setMsgEmail] = useState("")
  const [enviando, setEnviando] = useState(false)
  const [usuario, setUsuario] = useState("")
  const [msgUsuario, setMsgUsuario] = useState("")

  const prefixo = typeof window !== "undefined" ? `${window.location.host}/@` : "amiart.com.br/@"
  const problema = usuario ? problemaUsername(usuario) : "Escolha um usuário."
  const senhaOk = senhaForte(senha) && confirma === senha
  const podeEmail = emailValido(email) && senhaOk && !enviando

  useEffect(() => {
    if (!supabase) { setEtapa("naoConfigurado"); return }
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) { setEtapa("email"); return }
      const { data: nome } = await supabase!.rpc("meu_username")
      setEtapa(nome ? "pronto" : "usuario")
    })
  }, [])

  async function criarConta(e: FormEvent) {
    e.preventDefault()
    if (!supabase || !podeEmail) return
    setEnviando(true)
    setMsgEmail("Criando conta…")
    const { data, error } = await supabase.auth.signUp({ email: email.trim().toLowerCase(), password: senha })
    setEnviando(false)
    if (error) { setMsgEmail(erroAuth(error)); return }
    setSenha("")
    setConfirma("")
    if (!data.session) {
      setMsgEmail("A confirmação por email ainda está ligada no Supabase. Desligue em Authentication > Providers > Email.")
      return
    }
    setMsgEmail("")
    setEtapa("usuario")
  }

  async function salvarUsuario(e: FormEvent) {
    e.preventDefault()
    if (!supabase || problema) return
    setMsgUsuario("Salvando…")
    const { data, error } = await supabase.rpc("escolher_username", { p_username: usuario })
    if (error) { setMsgUsuario("Não foi possível salvar agora. Tente de novo."); return }
    if (data?.ok || data?.erro === "ja_escolhido") { setEtapa("pronto"); return }
    setMsgUsuario(MENSAGENS_USUARIO[data?.erro] ?? "Não foi possível salvar.")
  }

  const indice = { email: 0, usuario: 1, pronto: 2 } as Record<string, number>

  return (
    <main className="mx-auto my-8 max-w-md rounded-2xl border bg-card p-6">
      {etapa !== "carregando" && etapa !== "naoConfigurado" && (
        <div className="mb-5 flex gap-1.5" aria-hidden="true">
          {[0, 1, 2].map(i => (
            <i key={i} className={`h-1.5 flex-1 rounded-full ${i <= (indice[etapa] ?? 0) ? "bg-primary" : "bg-border"}`} />
          ))}
        </div>
      )}

      {etapa === "carregando" && <p role="status">Carregando…</p>}
      {etapa === "naoConfigurado" && <p>Site ainda não conectado ao Supabase (variáveis de ambiente).</p>}

      {etapa === "email" && (
        <form onSubmit={criarConta} className="space-y-4" noValidate>
          <span className="text-xs font-semibold text-muted-foreground">Etapa 1 de 3</span>
          <h1 className="text-2xl font-bold">Crie sua conta</h1>
          <p className="text-muted-foreground">Digite seu email e escolha uma senha.</p>
          <label className="block text-sm font-semibold">Email
            <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-normal" placeholder="voce@exemplo.com" />
          </label>
          <label className="block text-sm font-semibold">Senha
            <span className="mt-1 flex gap-2">
              <input type={mostrar ? "text" : "password"} required autoComplete="new-password" maxLength={72} value={senha}
                onChange={e => setSenha(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2 font-normal" />
              <button type="button" onClick={() => setMostrar(!mostrar)} className="rounded-lg border px-3 text-sm">
                {mostrar ? "Ocultar" : "Mostrar"}
              </button>
            </span>
          </label>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {(Object.keys(REGRAS_SENHA) as (keyof typeof REGRAS_SENHA)[]).map(k => (
              <li key={k} className={REGRAS_SENHA[k](senha) ? "text-green-600" : ""}>
                {{ length: "8 caracteres ou mais", upper: "Letra maiúscula", lower: "Letra minúscula", number: "Número", symbol: "Símbolo (!@#$…)" }[k]}
              </li>
            ))}
          </ul>
          <label className="block text-sm font-semibold">Repita a senha
            <input type={mostrar ? "text" : "password"} required autoComplete="new-password" maxLength={72} value={confirma}
              onChange={e => setConfirma(e.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-normal" />
          </label>
          {confirma && <p className="text-sm text-muted-foreground">{confirma === senha ? "As senhas são iguais." : "As senhas ainda não são iguais."}</p>}
          <button type="submit" disabled={!podeEmail} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">
            Continuar
          </button>
          <p role="status" aria-live="polite" className="min-h-5 text-sm">{msgEmail}</p>
          <p className="text-center text-sm">Já tem conta? <a href="/entrar" className="underline">Entrar</a></p>
        </form>
      )}

      {etapa === "usuario" && (
        <form onSubmit={salvarUsuario} className="space-y-4" noValidate>
          <span className="text-xs font-semibold text-muted-foreground">Etapa 2 de 3</span>
          <h1 className="text-2xl font-bold">Escolha seu usuário</h1>
          <p className="text-muted-foreground">Ele vira o endereço do seu perfil. Depois de salvo, não pode ser trocado.</p>
          <label className="block text-sm font-semibold">Usuário
            <span className="mt-1 flex items-center overflow-hidden rounded-lg border bg-background">
              <span className="bg-secondary px-3 py-2 text-sm font-normal text-muted-foreground">{prefixo}</span>
              <input required maxLength={30} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="seunome"
                value={usuario} onChange={e => setUsuario(limparUsername(e.target.value))}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 font-normal outline-none" />
            </span>
          </label>
          <p className={`text-sm ${usuario && problema ? "text-destructive" : "text-muted-foreground"}`}>
            {usuario ? (problema || `Seu perfil: ${prefixo}${usuario}`) : "Letras, números, ponto e _ (de 3 a 30)."}
          </p>
          <button type="submit" disabled={!usuario || !!problema} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">
            Salvar usuário
          </button>
          <p role="status" aria-live="polite" className="min-h-5 text-sm">{msgUsuario}</p>
        </form>
      )}

      {etapa === "pronto" && (
        <div className="space-y-4">
          <span className="text-xs font-semibold text-muted-foreground">Etapa 3 de 3</span>
          <h1 className="text-2xl font-bold">Conta criada</h1>
          <p className="text-muted-foreground">Pronto! Agora você já pode navegar pela loja.</p>
          <a href="/" className="block rounded-full bg-primary py-3 text-center font-bold text-primary-foreground">Ir para a loja</a>
        </div>
      )}
    </main>
  )
}
