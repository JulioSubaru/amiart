"use client"

import { useState, type FormEvent } from "react"
import { supabase } from "@/lib/supabase"
import { contaMudou, idade, type Perfil } from "@/lib/conta"
import { atualizarNotificacao, notificar } from "@/lib/notificar"

const ERROS: Record<string, string> = {
  nome: "Digite seu nome (de 2 a 80 letras).",
  nascimento: "Confira a data de nascimento.",
  cidade: "Digite sua cidade.",
  telefone: "WhatsApp com DDD, só números (10 a 13 dígitos).",
  muitas_tentativas: "Muitas tentativas nesta hora. Tente mais tarde.",
  nao_logado: "Sua sessão expirou. Entre de novo.",
  sem_usuario: "Escolha seu usuário antes de salvar os dados.",
}

const campo = "mt-1 w-full rounded-lg border bg-background px-3 py-2 text-base font-normal"

// Nome, nascimento, cidade e WhatsApp: vão na mensagem da encomenda.
export function FormPerfil({ inicial, textoBotao = "Salvar dados", onSalvo }: {
  inicial?: Perfil | null
  textoBotao?: string
  onSalvo?: () => void
}) {
  const [nome, setNome] = useState(inicial?.nome ?? "")
  const [nascimento, setNascimento] = useState(inicial?.nascimento ?? "")
  const [cidade, setCidade] = useState(inicial?.cidade ?? "")
  const [telefone, setTelefone] = useState(inicial?.telefone ?? "")
  const [erro, setErro] = useState("")
  const [enviando, setEnviando] = useState(false)

  const hoje = new Date().toISOString().slice(0, 10)
  const anos = nascimento ? idade(nascimento) : null
  const pode = nome.trim().length >= 2 && Boolean(nascimento) && cidade.trim().length >= 2 && !enviando

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!supabase || !pode) return
    setEnviando(true)
    setErro("")
    const aviso = notificar("Salvando seus dados…", "carregando")
    const { data, error } = await supabase.rpc("salvar_perfil", {
      p_nome: nome, p_nascimento: nascimento, p_cidade: cidade, p_telefone: telefone || null,
    })
    setEnviando(false)
    if (error || !data?.ok) {
      const msg = error ? "Não foi possível salvar agora. Tente de novo." : (ERROS[data?.erro] ?? "Não foi possível salvar.")
      setErro(msg)
      atualizarNotificacao(aviso, msg, "erro")
      return
    }
    atualizarNotificacao(aviso, "Dados salvos!", "sucesso")
    contaMudou()
    onSalvo?.()
  }

  return (
    <form onSubmit={salvar} className="space-y-4" noValidate>
      <label className="block text-sm font-semibold">Nome completo
        <input required maxLength={80} autoComplete="name" value={nome} onChange={e => setNome(e.target.value)} className={campo} />
      </label>
      <label className="block text-sm font-semibold">Data de nascimento
        <input type="date" required min="1900-01-01" max={hoje} value={nascimento} onChange={e => setNascimento(e.target.value)} className={campo} />
        {anos != null && anos >= 0 && <span className="mt-1 block text-xs font-normal text-muted-foreground">{anos} anos</span>}
      </label>
      <label className="block text-sm font-semibold">Cidade
        <input required maxLength={80} autoComplete="address-level2" placeholder="Ex.: São Paulo - SP" value={cidade} onChange={e => setCidade(e.target.value)} className={campo} />
      </label>
      <label className="block text-sm font-semibold">WhatsApp <span className="font-normal text-muted-foreground">(opcional)</span>
        <input type="tel" inputMode="tel" maxLength={20} autoComplete="tel" placeholder="(11) 91234-5678" value={telefone} onChange={e => setTelefone(e.target.value)} className={campo} />
      </label>
      <p className="text-xs text-muted-foreground">Esses dados só vão na mensagem da sua encomenda para o ateliê.</p>
      <button type="submit" disabled={!pode} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">
        {enviando ? "Salvando…" : textoBotao}
      </button>
      <p role="alert" className="min-h-5 text-sm text-destructive">{erro}</p>
    </form>
  )
}
