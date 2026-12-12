"use client"

import { Suspense, useEffect, useState, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { FormPerfil } from "@/components/form-perfil"
import { notificar } from "@/lib/notificar"
import { perfilCompleto, type Perfil } from "@/lib/conta"
import { destinoSeguro } from "@/lib/destino"
import { REGRAS_SENHA, senhaForte, emailValido, limparUsername, problemaUsername, erroAuth } from "@/lib/seguranca"

type Etapa = "carregando" | "email" | "usuario" | "dados" | "pronto" | "naoConfigurado"

const MENSAGENS_USUARIO: Record<string, string> = {
  formato: "Use só letras, números, ponto e _ (de 3 a 30).",
  reservado: "Esse usuário é reservado. Escolha outro.",
  em_uso: "Esse usuário já é de outra conta.",
  muitas_tentativas: "Muitas tentativas nesta hora. Tente mais tarde.",
  nao_logado: "Sua sessão expirou. Entre de novo.",
}

function Cadastro() {
  const voltar = destinoSeguro(useSearchParams().get("voltar"))
  const [perfil, setPerfil] = useState<Perfil | null>(null)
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
      const { data: p, error } = await supabase!.rpc("meu_perfil")
      if (error) {
        const { data: nome } = await supabase!.rpc("meu_username")
        setEtapa(nome ? "dados" : "usuario")
        return
      }
      setPerfil(p as Perfil | null)
      setEtapa(!p?.username ? "usuario" : perfilCompleto(p as Perfil) ? "pronto" : "dados")
    })
  }, [])

  async function criarConta(e: FormEvent) {
    e.preventDefault()
    if (!supabase || !podeEmail) return
    setEnviando(true)
    setMsgEmail("Criando conta…")
    const { data, error } = await supabase.auth.signUp({ email: email.trim().toLowerCase(), password: senha })
    setEnviando(false)
    if (error) { setMsgEmail(erroAuth(error)); notificar(erroAuth(error), "erro"); return }
    setSenha("")
    setConfirma("")
    if (!data.session) {
      setMsgEmail("A confirmação por email ainda está ligada no Supabase. Desligue em Authentication > Providers > Email.")
      return
    }
    setMsgEmail("")
    notificar("Conta criada! Agora escolha seu usuário.")
    setEtapa("usuario")
  }

  async function salvarUsuario(e: FormEvent) {
    e.preventDefault()
    if (!supabase || problema) return
    setMsgUsuario("Salvando…")
    const { data, error } = await supabase.rpc("escolher_username", { p_username: usuario })
    if (error) { console.error("escolher_username:", error.code, error.message); setMsgUsuario("Não foi possível salvar agora. Tente de novo."); notificar("Não foi possível salvar o usuário.", "erro"); return }
    if (data?.ok || data?.erro === "ja_escolhido") { notificar("Usuário salvo!"); setEtapa("dados"); return }
    const msg = MENSAGENS_USUARIO[data?.erro] ?? "Não foi possível salvar."
    setMsgUsuario(msg)
    notificar(msg, "erro")
  }

  const indice = { email: 0, usuario: 1, dados: 2, pronto: 3 } as Record<string, number>

  return (
    <main className="mx-4 my-8 max-w-md rounded-3xl border border-white/70 bg-white/85 p-6 shadow-[0_20px_50px_-30px_rgb(120_80_160/0.35)] backdrop-blur sm:mx-auto">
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
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-base font-normal" placeholder="voce@exemplo.com" />
          </label>
          <label className="block text-sm font-semibold">Senha
            <span className="mt-1 flex gap-2">
              <input type={mostrar ? "text" : "password"} required autoComplete="new-password" maxLength={72} value={senha}
                onChange={e => setSenha(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2 text-base font-normal" />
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
              onChange={e => setConfirma(e.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-base font-normal" />
          </label>
          {confirma && <p className="text-sm text-muted-foreground">{confirma === senha ? "As senhas são iguais." : "As senhas ainda não são iguais."}</p>}
          <button type="submit" disabled={!podeEmail} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">
            Continuar
          </button>
          <p role="status" aria-live="polite" className="min-h-5 text-sm">{msgEmail}</p>
          <p className="text-center text-sm">Já tem conta? <a href={voltar !== "/" ? `/entrar?voltar=${encodeURIComponent(voltar)}` : "/entrar"} className="underline">Entrar</a></p>
        </form>
      )}

      {etapa === "usuario" && (
        <form onSubmit={salvarUsuario} className="space-y-4" noValidate>
          <span className="text-xs font-semibold text-muted-foreground">Etapa 2 de 3</span>
          <h1 className="text-2xl font-bold">Escolha seu usuário</h1>
          <p className="text-muted-foreground">Ele vira o endereço do seu perfil. Depois de salvo, não pode ser trocado.</p>
          <label className="block text-sm font-semibold">Usuário
            <span className="mt-1 flex items-center overflow-hidden rounded-lg border bg-background">
              <span className="bg-secondary px-3 py-2.5 text-sm font-normal text-muted-foreground"><span className="sm:hidden">@</span><span className="hidden sm:inline">{prefixo}</span></span>
              <input required maxLength={30} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="seunome"
                value={usuario} onChange={e => setUsuario(limparUsername(e.target.value))}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base font-normal outline-none" />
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

      {etapa === "dados" && (
        <div className="space-y-4">
          <span className="text-xs font-semibold text-muted-foreground">Etapa 3 de 3</span>
          <h1 className="text-2xl font-bold">Seus dados</h1>
          <p className="text-muted-foreground">Para o ateliê saber quem está encomendando.</p>
          <FormPerfil inicial={perfil} textoBotao="Concluir cadastro" onSalvo={() => setEtapa("pronto")} />
        </div>
      )}

      {etapa === "pronto" && (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">Conta pronta</h1>
          <p className="text-muted-foreground">{voltar !== "/" ? "Tudo certo! Volte para a peça e faça sua encomenda." : "Pronto! Agora você já pode encomendar as peças."}</p>
          <a href={voltar !== "/" ? voltar : "/#pecas"} className="block rounded-full bg-primary py-3 text-center font-bold text-primary-foreground">
            {voltar !== "/" ? "Voltar para a peça" : "Ver as peças"}
          </a>
        </div>
      )}
    </main>
  )
}

export default function CadastroPage() {
  return (
    <Suspense fallback={<main className="mx-auto my-8 max-w-md p-6">Carregando…</main>}>
      <Cadastro />
    </Suspense>
  )
}
