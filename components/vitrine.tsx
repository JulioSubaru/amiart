"use client"

import { useState } from "react"
import ProductList, { type ProductItem } from "@/components/ui/shadcn-studio-product-list-01"
import { adicionar } from "@/lib/carrinho"
import type { ProdutoRow } from "@/lib/produtos"

export function Vitrine({ produtos, erro }: { produtos: ProdutoRow[]; erro: boolean }) {
  const [aviso, setAviso] = useState("")

  const itens: ProductItem[] = produtos.map(p => ({
    id: p.id,
    name: p.nome,
    description: p.descricao,
    image: p.imagem,
    imgAlt: p.nome,
    href: `/peca/${p.id}`,
    price: p.preco_centavos,
    soldOut: p.estoque === 0,
  }))

  function onAdd(id: number) {
    const p = produtos.find(x => x.id === id)
    if (!p || p.estoque === 0) return
    if (p.preco_centavos == null) {
      setAviso(`"${p.nome}" está com preço a combinar. Adicionei para você encomendar.`)
    } else {
      setAviso(`"${p.nome}" adicionado ao carrinho.`)
    }
    adicionar(id)
    setTimeout(() => setAviso(""), 2500)
  }

  if (erro) {
    return (
      <section id="pecas" className="bg-muted px-4 py-16 text-center">
        <p>Não foi possível carregar as peças agora. Tente de novo em instantes.</p>
      </section>
    )
  }

  return (
    <>
      <ProductList products={itens} onAdd={onAdd} />
      <p role="status" aria-live="polite" className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-sm text-background empty:hidden">
        {aviso}
      </p>
    </>
  )
}
