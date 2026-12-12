"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, MessageCircle, ShoppingCart } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { adicionar, reais } from "@/lib/carrinho"
import { WHATSAPP } from "@/lib/config"
import type { ProdutoRow } from "@/lib/produtos"

// Página de uma peça: foto, descrição, preço, carrinho e encomenda direta pelo WhatsApp.
export function PecaDetalhe({ id }: { id: string }) {
  const [peca, setPeca] = useState<ProdutoRow | null>(null)
  const [estado, setEstado] = useState<"carregando" | "ok" | "nao_encontrada">("carregando")
  const [quantidade, setQuantidade] = useState(1)
  const [obs, setObs] = useState("")
  const [aviso, setAviso] = useState("")

  useEffect(() => {
    const num = Number(id)
    if (!supabase || !Number.isInteger(num) || num < 1) { setEstado("nao_encontrada"); return }
    supabase
      .from("produtos")
      .select("id, nome, descricao, imagem, preco_centavos, estoque")
      .eq("id", num)
      .maybeSingle()
      .then(({ data }) => {
        if (data) { setPeca(data as ProdutoRow); setEstado("ok") }
        else setEstado("nao_encontrada")
      })
  }, [id])

  if (estado === "carregando") return <main className="mx-auto max-w-5xl px-5 py-16">Carregando…</main>
  if (estado === "nao_encontrada" || !peca) {
    return (
      <main className="mx-auto max-w-5xl space-y-4 px-5 py-16">
        <p>Peça não encontrada.</p>
        <Link href="/#pecas" className="underline">Ver todas as peças</Link>
      </main>
    )
  }

  const esgotada = peca.estoque === 0
  const preco = peca.preco_centavos == null ? "Preço a combinar" : reais(peca.preco_centavos)
  const linhas = [
    "Olá! Quero encomendar:",
    "",
    `- ${quantidade}x ${peca.nome}` + (peca.preco_centavos == null ? " (preço a combinar)" : ` (${reais(peca.preco_centavos)} cada)`),
  ]
  if (obs.trim()) linhas.push("", `Observações: ${obs.trim()}`)
  const whatsapp = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join("\n"))}` : ""

  function noCarrinho() {
    adicionar(peca!.id, quantidade)
    setAviso("Adicionado ao carrinho.")
    setTimeout(() => setAviso(""), 2500)
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/#pecas" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Voltar às peças
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={peca.imagem} alt={peca.nome} className="aspect-square w-full rounded-2xl border object-cover" />

        <div className="space-y-5">
          <h1 className="text-3xl font-bold">{peca.nome}</h1>
          <p className="text-2xl font-bold text-primary">{esgotada ? "Esgotado" : preco}</p>
          <p className="text-muted-foreground">{peca.descricao}</p>
          <p className="text-sm text-muted-foreground">Feito à mão em crochê. Cores e detalhes podem ser combinados na encomenda.</p>

          <label className="block text-sm font-semibold">Quantidade
            <input type="number" min={1} max={50} value={quantidade}
              onChange={e => setQuantidade(Math.max(1, Math.min(50, Math.round(Number(e.target.value)) || 1)))}
              className="mt-1 block w-24 rounded-lg border bg-background px-3 py-2 font-normal" />
          </label>

          <label className="block text-sm font-semibold">Observações (cor, tamanho, prazo…)
            <textarea value={obs} maxLength={500} rows={3} onChange={e => setObs(e.target.value)}
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-normal" />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            {whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noopener"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25d366] px-6 py-3 font-bold text-white">
                <MessageCircle className="h-5 w-5" /> Encomendar pelo WhatsApp
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">WhatsApp ainda não configurado.</p>
            )}
            <button type="button" onClick={noCarrinho} disabled={esgotada}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-primary px-6 py-3 font-bold disabled:opacity-50">
              <ShoppingCart className="h-5 w-5" /> Adicionar ao carrinho
            </button>
          </div>
          <p role="status" aria-live="polite" className="min-h-5 text-sm text-primary">{aviso}</p>
        </div>
      </div>
    </main>
  )
}
