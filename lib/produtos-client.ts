import { supabase } from "@/lib/supabase"
import type { ProdutoRow } from "@/lib/produtos"

// Versão para o navegador: pega só as peças pedidas
export async function buscarProdutosClient(ids: number[]): Promise<ProdutoRow[]> {
  if (!supabase || ids.length === 0) return []
  const { data, error } = await supabase
    .from("produtos")
    .select("id, nome, descricao, imagem, preco_centavos, estoque")
    .in("id", ids)
  if (error) throw error
  return (data ?? []) as ProdutoRow[]
}
