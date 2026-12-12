import { supabase } from "@/lib/supabase"

export type ProdutoRow = {
  id: number
  nome: string
  descricao: string
  imagem: string
  preco_centavos: number | null
  estoque: number | null
}

// Lê só as peças ativas (a política de RLS já garante isso).
export async function buscarProdutos(): Promise<{ produtos: ProdutoRow[]; erro: boolean }> {
  if (!supabase) return { produtos: [], erro: true }
  const { data, error } = await supabase
    .from("produtos")
    .select("id, nome, descricao, imagem, preco_centavos, estoque")
    .order("ordem")
  if (error || !data) return { produtos: [], erro: true }
  return { produtos: data as ProdutoRow[], erro: false }
}
