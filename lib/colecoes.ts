import { supabase } from "@/lib/supabase"
import { buscarProdutos, type ProdutoRow } from "@/lib/produtos"

export type TipoColecao = "prontas" | "tema" | "chaveiros" | "kits" | "outro"

export const NOME_TIPO: Record<TipoColecao, string> = {
  prontas: "Peças prontas",
  tema: "Tema",
  chaveiros: "Chaveiros",
  kits: "Kits",
  outro: "Coleção",
}

export type Colecao = {
  id: number
  slug: string
  nome: string
  descricao: string
  tipo: TipoColecao
  ordem: number
  ativa: boolean
}

export type ColecaoResumo = Colecao & { capas: string[]; total: number }

type LinhaProduto = { produtos: (ProdutoRow & { ordem: number }) | null }

// Coleções ativas, com até 3 fotos de capa (das próprias peças)
export async function buscarColecoes(): Promise<{ colecoes: ColecaoResumo[]; erro: boolean }> {
  if (!supabase) return { colecoes: [], erro: true }
  const { data, error } = await supabase
    .from("colecoes")
    .select("id, slug, nome, descricao, tipo, ordem, ativa, produto_colecao(produtos(imagem, ordem))")
    .eq("ativa", true)
    .order("ordem")
  if (error || !data) return { colecoes: [], erro: true }
  const colecoes = (data as unknown as (Colecao & { produto_colecao: { produtos: { imagem: string; ordem: number } | null }[] })[]).map(c => {
    const pecas = c.produto_colecao.map(x => x.produtos).filter(Boolean) as { imagem: string; ordem: number }[]
    pecas.sort((a, b) => a.ordem - b.ordem)
    const { produto_colecao: _, ...resto } = c
    return { ...resto, capas: pecas.slice(0, 3).map(p => p.imagem), total: pecas.length }
  })
  return { colecoes, erro: false }
}

// Uma coleção e suas peças
export async function buscarColecao(slug: string): Promise<{ colecao: Colecao | null; produtos: ProdutoRow[]; erro: boolean }> {
  if (!supabase || !/^[a-z0-9-]{1,60}$/.test(slug)) return { colecao: null, produtos: [], erro: !supabase }
  const { data, error } = await supabase
    .from("colecoes")
    .select("id, slug, nome, descricao, tipo, ordem, ativa, produto_colecao(produtos(id, nome, descricao, imagem, preco_centavos, estoque, ordem))")
    .eq("slug", slug)
    .eq("ativa", true)
    .maybeSingle()
  if (error) return { colecao: null, produtos: [], erro: true }
  if (!data) return { colecao: null, produtos: [], erro: false }
  const linhas = (data as unknown as { produto_colecao: LinhaProduto[] }).produto_colecao
  const produtos = linhas.map(l => l.produtos).filter(Boolean) as (ProdutoRow & { ordem: number })[]
  produtos.sort((a, b) => a.ordem - b.ordem)
  const { produto_colecao: _, ...colecao } = data as unknown as Colecao & { produto_colecao: unknown }
  return { colecao, produtos, erro: false }
}

// Enquanto o colecoes.sql não roda no banco, as coleções principais saem da lista de peças
const RESERVA: Record<string, { nome: string; descricao: string; tipo: TipoColecao; filtro: (p: ProdutoRow) => boolean }> = {
  "pecas-prontas": { nome: "Peças prontas", descricao: "Amigurumis feitos à mão, prontos para levar.", tipo: "prontas", filtro: p => !/chaveir|kit/i.test(p.nome) },
  "chaveiros-e-kits": { nome: "Chaveiros e kits", descricao: "Chaveiros e kits pequenos, ótimos para presentear.", tipo: "chaveiros", filtro: p => /chaveir|kit/i.test(p.nome) },
}

export async function buscarColecaoOuReserva(slug: string) {
  const r = await buscarColecao(slug)
  const reserva = RESERVA[slug]
  if (!r.erro || !reserva) return r
  const { produtos, erro } = await buscarProdutos()
  if (erro) return r
  const colecao: Colecao = { id: 0, slug, nome: reserva.nome, descricao: reserva.descricao, tipo: reserva.tipo, ordem: 0, ativa: true }
  return { colecao, produtos: produtos.filter(reserva.filtro), erro: false }
}
