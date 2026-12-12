"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { definir, lerCarrinho, ouvirCarrinho, reais, type Carrinho } from "@/lib/carrinho"
import { buscarProdutosClient } from "@/lib/produtos-client"
import type { ProdutoRow } from "@/lib/produtos"
import { WHATSAPP } from "@/lib/config"

export function useCarrinho(): Carrinho {
  const snap = useSyncExternalStore(
    ouvirCarrinho,
    () => JSON.stringify(lerCarrinho()),
    () => "{}",
  )
  return JSON.parse(snap) as Carrinho
}

// Lista do carrinho com preços vindos do banco
export function CarrinhoItens() {
  const carrinho = useCarrinho()
  const [produtos, setProdutos] = useState<Record<number, ProdutoRow>>({})
  const [erro, setErro] = useState(false)
  const ids = Object.keys(carrinho).join(",")

  useEffect(() => {
    if (!supabase || !ids) return
    buscarProdutosClient(Object.keys(carrinho).map(Number))
      .then(lista => setProdutos(Object.fromEntries(lista.map(p => [p.id, p]))))
      .catch(() => setErro(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])

  if (!supabase) return <p>Loja ainda não conectada ao Supabase (variáveis de ambiente).</p>
  const itens = Object.keys(carrinho).map(Number).filter(id => produtos[id])
  if (Object.keys(carrinho).length === 0) {
    return <p>Seu carrinho está vazio. <Link href="/#pecas" className="underline">Ver peças</Link></p>
  }
  if (erro) return <p>Não foi possível carregar o carrinho. Tente de novo.</p>

  const total = itens.reduce((s, id) => s + (produtos[id].preco_centavos ?? 0) * carrinho[id], 0)
  const aCombinar = itens.some(id => produtos[id].preco_centavos == null)

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {itens.map(id => {
          const p = produtos[id]
          return (
            <li key={id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.imagem} alt={p.nome} className="h-16 w-16 rounded-lg object-cover" />
              <div className="flex-1">
                <strong>{p.nome}</strong>
                <p className="text-sm text-muted-foreground">
                  {p.preco_centavos == null ? "Preço a combinar" : reais(p.preco_centavos)}
                </p>
              </div>
              <input type="number" min={1} max={50} value={carrinho[id]} aria-label={`Quantidade de ${p.nome}`}
                onChange={e => {
                  const v = Math.round(Number(e.target.value))
                  definir(id, v < 1 ? 0 : Math.min(50, v))
                }}
                className="w-16 rounded-lg border bg-background px-2 py-1" />
              <button type="button" onClick={() => definir(id, 0)} className="rounded-lg border px-3 py-1 text-sm">Remover</button>
            </li>
          )
        })}
      </ul>
      <p className="text-xl">Total: <strong>{reais(total)}</strong>{aCombinar && " + peças a combinar"}</p>
      <p className="text-sm text-muted-foreground">Você confirma os detalhes e o pagamento direto com a Amiart, pelo WhatsApp.</p>
      <Link href="/encomendar" className="inline-block rounded-full bg-[#25d366] px-6 py-3 font-bold text-white">
        Encomendar pelo WhatsApp
      </Link>
      {!WHATSAPP && <p className="text-xs text-muted-foreground">WhatsApp ainda não configurado.</p>}
    </div>
  )
}
