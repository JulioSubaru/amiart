"use client"

import ProductList, { type ProductItem } from "@/components/ui/shadcn-studio-product-list-01"
import { linkEncomenda } from "@/lib/encomenda"
import type { ProdutoRow } from "@/lib/produtos"

export function Vitrine({ produtos, erro }: { produtos: ProdutoRow[]; erro: boolean }) {
  if (erro) {
    return (
      <section id="pecas" className="bg-muted px-4 py-16 text-center">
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
    whatsappHref: p.estoque === 0 ? "" : linkEncomenda(p.nome, p.preco_centavos),
  }))

  return <ProductList products={itens} />
}
