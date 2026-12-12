"use client"

import ProductList, { type ProductItem } from "@/components/ui/shadcn-studio-product-list-01"
import type { ProdutoRow } from "@/lib/produtos"

export function Vitrine({ produtos, erro, titulo, linha, descricao, sectionId }: {
  produtos: ProdutoRow[]
  erro: boolean
  titulo?: string
  linha?: string
  descricao?: string
  sectionId?: string
}) {
  if (erro) {
    return (
      <section id={sectionId ?? "pecas"} className="px-4 py-16 text-center">
        <p>Não foi possível carregar as peças agora. Tente de novo em instantes.</p>
      </section>
    )
  }

  const itens: ProductItem[] = produtos.map(p => ({
    id: p.id,
    name: p.nome,
    description: p.descricao,
    image: p.imagem,
    imgAlt: p.nome,
    href: `/peca/${p.id}`,
    price: p.preco_centavos,
    soldOut: p.estoque === 0,
    orderHref: p.estoque === 0 ? "" : `/peca/${p.id}#encomendar`,
  }))

  return <ProductList products={itens} title={titulo} eyebrow={linha} description={descricao} sectionId={sectionId} />
}
