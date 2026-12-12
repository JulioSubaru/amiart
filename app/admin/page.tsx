"use client"

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Plus, Trash2 } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useConta } from "@/lib/conta"
import { notificar, atualizarNotificacao } from "@/lib/notificar"
import { NOME_TIPO, type Colecao, type TipoColecao } from "@/lib/colecoes"

type Peca = { id: number; nome: string; imagem: string }
type Rascunho = { nome: string; slug: string; descricao: string; tipo: TipoColecao }

const VAZIO: Rascunho = { nome: "", slug: "", descricao: "", tipo: "tema" }
const campo = "mt-1 w-full rounded-xl border bg-background px-3 py-2.5 text-base font-normal"

// "Tema Natal 2026" → "tema-natal-2026"
function paraSlug(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60)
}

function Painel() {
  const [colecoes, setColecoes] = useState<Colecao[]>([])
  const [pecas, setPecas] = useState<Peca[]>([])
  const [ligacoes, setLigacoes] = useState<Set<string>>(new Set())
  const [selecionada, setSelecionada] = useState<number | null>(null)
  const [form, setForm] = useState<Rascunho>(VAZIO)
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(async () => {
    if (!supabase) return
    const [c, p, l] = await Promise.all([
      supabase.from("colecoes").select("id, slug, nome, descricao, tipo, ordem, ativa").order("ordem"),
      supabase.from("produtos").select("id, nome, imagem").order("ordem"),
      supabase.from("produto_colecao").select("produto_id, colecao_id"),
    ])
    if (c.error || p.error || l.error) { notificar("Não foi possível carregar as coleções.", "erro"); return }
    setColecoes(c.data as Colecao[])
    setPecas(p.data as Peca[])
    setLigacoes(new Set((l.data as { produto_id: number; colecao_id: number }[]).map(x => `${x.colecao_id}:${x.produto_id}`)))
  }, [])

  useEffect(() => { carregar() }, [carregar])

  const atual = useMemo(() => colecoes.find(c => c.id === selecionada) ?? null, [colecoes, selecionada])

  function escolher(c: Colecao | null) {
    setSelecionada(c?.id ?? null)
    setForm(c ? { nome: c.nome, slug: c.slug, descricao: c.descricao, tipo: c.tipo } : VAZIO)
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!supabase || salvando) return
    const dados = { nome: form.nome.trim(), slug: paraSlug(form.slug || form.nome), descricao: form.descricao.trim(), tipo: form.tipo }
    if (dados.nome.length < 2 || !dados.slug) { notificar("Dê um nome para a coleção.", "erro"); return }
    setSalvando(true)
    const aviso = notificar("Salvando coleção…", "carregando")
    const res = atual
      ? await supabase.from("colecoes").update(dados).eq("id", atual.id).select("id").single()
      : await supabase.from("colecoes").insert({ ...dados, ordem: (colecoes.at(-1)?.ordem ?? 0) + 1 }).select("id").single()
    setSalvando(false)
    if (res.error) {
      atualizarNotificacao(aviso, res.error.code === "23505" ? "Já existe uma coleção com esse endereço." : "Não foi possível salvar.", "erro")
      return
    }
    atualizarNotificacao(aviso, atual ? "Coleção atualizada!" : "Coleção criada! Agora marque as peças.")
    await carregar()
    setSelecionada(res.data.id)
  }

  async function alternarAtiva(c: Colecao) {
    if (!supabase) return
    const { error } = await supabase.from("colecoes").update({ ativa: !c.ativa }).eq("id", c.id)
    if (error) { notificar("Não foi possível mudar.", "erro"); return }
    notificar(c.ativa ? `"${c.nome}" foi escondida do site.` : `"${c.nome}" está visível no site.`, "info")
    carregar()
  }

  async function mover(c: Colecao, dir: -1 | 1) {
    if (!supabase) return
    const i = colecoes.findIndex(x => x.id === c.id)
    const outra = colecoes[i + dir]
    if (!outra) return
    // troca as posições (e garante ordens diferentes)
    const a = outra.ordem === c.ordem ? c.ordem + dir : outra.ordem
    const r1 = await supabase.from("colecoes").update({ ordem: a }).eq("id", c.id)
    const r2 = await supabase.from("colecoes").update({ ordem: c.ordem }).eq("id", outra.id)
    if (r1.error || r2.error) { notificar("Não foi possível mudar a ordem.", "erro"); return }
    carregar()
  }

  async function apagar(c: Colecao) {
    if (!supabase) return
    if (!window.confirm(`Apagar a coleção "${c.nome}"? As peças continuam na loja; só a coleção some.`)) return
    const { error } = await supabase.from("colecoes").delete().eq("id", c.id)
    if (error) { notificar("Não foi possível apagar.", "erro"); return }
    notificar(`Coleção "${c.nome}" apagada.`, "info")
    escolher(null)
    carregar()
  }

  async function alternarPeca(peca: Peca) {
    if (!supabase || !atual) return
    const chave = `${atual.id}:${peca.id}`
    const tem = ligacoes.has(chave)
    // muda na tela na hora e desfaz se der erro
    setLigacoes(s => { const n = new Set(s); if (tem) n.delete(chave); else n.add(chave); return n })
    const { error } = tem
      ? await supabase.from("produto_colecao").delete().eq("colecao_id", atual.id).eq("produto_id", peca.id)
      : await supabase.from("produto_colecao").insert({ colecao_id: atual.id, produto_id: peca.id })
    if (error) {
      setLigacoes(s => { const n = new Set(s); if (tem) n.add(chave); else n.delete(chave); return n })
      notificar("Não foi possível salvar.", "erro")
      return
    }
    notificar(tem ? `"${peca.nome}" saiu de ${atual.nome}.` : `"${peca.nome}" entrou em ${atual.nome}.`)
  }

  const total = (id: number) => [...ligacoes].filter(k => k.startsWith(`${id}:`)).length

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {/* Lista de coleções */}
      <aside className="space-y-3">
        <button type="button" onClick={() => escolher(null)}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 font-bold text-primary-foreground">
          <Plus className="h-4 w-4" /> Nova coleção
        </button>
        <ul className="space-y-2">
          {colecoes.map((c, i) => (
            <li key={c.id}
              className={`flex items-center gap-2 rounded-2xl border p-2 pl-3 transition ${c.id === selecionada ? "border-primary bg-white" : "border-white/70 bg-white/70"} ${c.ativa ? "" : "opacity-60"}`}>
              <button type="button" onClick={() => escolher(c)} className="min-w-0 flex-1 py-1 text-left">
                <b className="block truncate">{c.nome}</b>
                <span className="text-xs text-muted-foreground">{NOME_TIPO[c.tipo]} · {total(c.id)} peças{c.ativa ? "" : " · escondida"}</span>
              </button>
              <div className="flex shrink-0">
                <button type="button" aria-label={`Subir ${c.nome}`} disabled={i === 0} onClick={() => mover(c, -1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" aria-label={`Descer ${c.nome}`} disabled={i === colecoes.length - 1} onClick={() => mover(c, 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                <button type="button" aria-label={c.ativa ? `Esconder ${c.nome}` : `Mostrar ${c.nome}`} onClick={() => alternarAtiva(c)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted">
                  {c.ativa ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      {/* Edição */}
      <section className="space-y-6 rounded-[2rem] border border-white/70 bg-white/80 p-5 backdrop-blur sm:p-8">
        <form onSubmit={salvar} className="space-y-4">
          <h2 className="text-xl font-bold">{atual ? `Editar: ${atual.nome}` : "Nova coleção"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Nome
              <input required maxLength={60} value={form.nome} placeholder="Ex.: Tema Natal"
                onChange={e => setForm(f => ({ ...f, nome: e.target.value, slug: atual ? f.slug : paraSlug(e.target.value) }))} className={campo} />
            </label>
            <label className="block text-sm font-semibold">Tipo
              <select value={form.tipo} onChange={e => setForm(f => ({ ...f, tipo: e.target.value as TipoColecao }))} className={campo}>
                {(Object.keys(NOME_TIPO) as TipoColecao[]).map(t => <option key={t} value={t}>{NOME_TIPO[t]}</option>)}
              </select>
            </label>
          </div>
          <label className="block text-sm font-semibold">Endereço
            <span className="mt-1 flex overflow-hidden rounded-xl border bg-background">
              <span className="hidden items-center bg-muted px-3 text-sm text-muted-foreground sm:flex">/colecao/</span>
              <input maxLength={60} value={form.slug} onChange={e => setForm(f => ({ ...f, slug: paraSlug(e.target.value) }))}
                className="min-w-0 flex-1 px-3 py-2.5 text-base font-normal outline-none" />
            </span>
          </label>
          <label className="block text-sm font-semibold">Descrição <span className="font-normal text-muted-foreground">(opcional)</span>
            <textarea maxLength={300} rows={2} value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} className={campo} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={salvando} className="rounded-full bg-primary px-6 py-2.5 font-bold text-primary-foreground disabled:opacity-60">
              {salvando ? "Salvando…" : atual ? "Salvar mudanças" : "Criar coleção"}
            </button>
            {atual && (
              <>
                <Link href={`/colecao/${atual.slug}`} target="_blank" className="rounded-full border px-5 py-2.5 font-semibold">Ver no site</Link>
                <button type="button" onClick={() => apagar(atual)} className="ml-auto inline-flex items-center gap-1 rounded-full px-4 py-2.5 font-semibold text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4" /> Apagar
                </button>
              </>
            )}
          </div>
        </form>

        {atual ? (
          <div>
            <h3 className="font-bold">Peças nesta coleção</h3>
            <p className="text-sm text-muted-foreground">Toque nas peças para colocar ou tirar. Salva na hora.</p>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {pecas.map(p => {
                const marcada = ligacoes.has(`${atual.id}:${p.id}`)
                return (
                  <li key={p.id}>
                    <button type="button" aria-pressed={marcada} onClick={() => alternarPeca(p)}
                      className={`relative block w-full overflow-hidden rounded-2xl border-2 text-left transition ${marcada ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.imagem} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                      <span className="block truncate bg-white px-2 py-1.5 text-xs font-semibold">{p.nome}</span>
                      {marcada && <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" /></span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Crie a coleção e depois escolha as peças dela.</p>
        )}
      </section>
    </div>
  )
}

// Painel da Beatriz: organizar peças prontas, temas, chaveiros, kits...
export default function AdminPage() {
  const conta = useConta()
  const [admin, setAdmin] = useState<"carregando" | "sim" | "nao" | "erro">("carregando")

  useEffect(() => {
    if (conta.estado !== "logado" || !supabase) return
    supabase.rpc("eh_admin").then(({ data, error }) => setAdmin(error ? "erro" : data ? "sim" : "nao"))
  }, [conta.estado])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-sm font-semibold text-primary">Painel do ateliê</p>
      <h1 className="mb-6 text-3xl font-bold sm:text-4xl">Organizar coleções</h1>

      {conta.estado === "carregando" && <p role="status">Carregando…</p>}
      {conta.estado === "deslogado" && (
        <p>Entre na conta do ateliê para organizar a loja. <Link href="/entrar?voltar=/admin" className="font-semibold text-primary underline">Entrar</Link></p>
      )}
      {conta.estado === "logado" && admin === "carregando" && <p role="status">Verificando acesso…</p>}
      {conta.estado === "logado" && admin === "nao" && <p>Esta conta não tem acesso ao painel.</p>}
      {conta.estado === "logado" && admin === "erro" && <p>O painel ainda não foi ativado no banco (falta rodar o arquivo colecoes.sql).</p>}
      {conta.estado === "logado" && admin === "sim" && <Painel />}
    </main>
  )
}
