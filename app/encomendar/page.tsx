"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { lerCarrinho, reais, useCarrinhoSnapshot } from "@/lib/carrinho"
import { buscarProdutosClient } from "@/lib/produtos-client"
import type { ProdutoRow } from "@/lib/produtos"
import { WHATSAPP } from "@/lib/config"

export default function EncomendarPage() {
  const snapshot = useCarrinhoSnapshot()
  const carrinho = JSON.parse(snapshot) as Record<string, number>
  const [produtos, setProdutos] = useState<Record<number, ProdutoRow>>({})
  const [nome, setNome] = useState("")
  const [obs, setObs] = useState("")
  const [vazio, setVazio] = useState(false)
  const ids = Object.keys(carrinho).join(",")

  useEffect(() => {
    if (!supabase) return
    buscarProdutosClient(Object.keys(lerCarrinho()).map(Number))
      .then(lista => setProdutos(Object.fromEntries(lista.map(p => [p.id, p]))))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])

  useEffect(() => setVazio(Object.keys(lerCarrinho()).length === 0), [ids])

  const itens = Object.keys(carrinho).map(Number).filter(id => produtos[id])
  const total = itens.reduce((s, id) => s + (produtos[id].preco_centavos ?? 0) * carrinho[id], 0)
  const aCombinar = itens.some(id => produtos[id]?.preco_centavos == null)

  const linhas = ["Olá! Quero encomendar:", ""]
  for (const id of itens) {
    const p = produtos[id]
    const q = carrinho[id]
    linhas.push(p.preco_centavos == null
      ? `- ${q}x ${p.nome} (preço a combinar)`
      : `- ${q}x ${p.nome} (${reais(p.preco_centavos)} cada)`)
  }
  linhas.push("", `Total estimado: ${reais(total)}${aCombinar ? " + peças a combinar" : ""}`)
  if (nome.trim()) linhas.push(`Nome: ${nome.trim()}`)
  if (obs.trim()) linhas.push(`Observações: ${obs.trim()}`)
  const href = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join("\n"))}` : "#"

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-5 py-10">
      <h1 className="text-3xl font-bold">Encomendar pelo WhatsApp</h1>
      {!supabase && <p>Loja ainda não conectada ao Supabase.</p>}
      {supabase && vazio && <p>Seu carrinho está vazio. <Link href="/#pecas" className="underline">Escolher peças</Link></p>}
      {supabase && !vazio && (
        <>
          <ul className="space-y-1">
            {itens.map(id => (
              <li key={id}>{carrinho[id]}x {produtos[id].nome}: {produtos[id].preco_centavos == null ? "a combinar" : reais(produtos[id].preco_centavos! * carrinho[id])}</li>
            ))}
          </ul>
          <p className="text-xl">Total estimado: <strong>{reais(total)}</strong></p>
          {aCombinar && <p className="text-sm text-muted-foreground">Algumas peças estão com preço a combinar. Esse valor não entra no total.</p>}
          <label className="block text-sm font-semibold">Seu nome
            <input value={nome} maxLength={60} onChange={e => setNome(e.target.value)} autoComplete="name"
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-normal" />
          </label>
          <label className="block text-sm font-semibold">Observações (cor, tamanho, prazo…)
            <textarea value={obs} maxLength={500} rows={3} onChange={e => setObs(e.target.value)}
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-normal" />
          </label>
          <a href={href} target="_blank" rel="noopener" className="inline-block rounded-full bg-[#25d366] px-6 py-3 font-bold text-white">
            Enviar encomenda pelo WhatsApp
          </a>
          <p className="text-sm text-muted-foreground">Ao clicar, o WhatsApp abre com o pedido pronto. É só enviar.</p>
        </>
      )}
    </main>
  )
}
