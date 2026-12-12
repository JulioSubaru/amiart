"use client"

import { ProductRevealCard } from "@/components/ui/product-reveal-card"

// Lista de produtos da home. Layout do componente shadcn studio, com o card de revelação no hover.
export type ProductItem = {
  id: number
  image: string
  imgAlt: string
  name: string
  description: string
  price: number | null // em centavos
  soldOut?: boolean
  href?: string
  features?: string[]
}

type ProductProps = {
  products: ProductItem[]
  onAdd?: (id: number) => void
}

const brl = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

const ProductList = ({ products, onAdd }: ProductProps) => {
  return (
    <section className="bg-muted py-8 sm:py-12" id="pecas">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <p className="text-sm font-medium">Amiart ateliê</p>
          <h2 className="text-2xl font-semibold sm:text-3xl lg:text-4xl">Peças em crochê</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map(product => (
            <ProductRevealCard
              key={product.id}
              name={product.name}
              imgAlt={product.imgAlt}
              image={product.image}
              description={product.description}
              features={product.features}
              price={product.soldOut ? "Esgotado" : product.price == null ? "Preço a combinar" : brl(product.price)}
              href={product.href}
              onAdd={() => onAdd?.(product.id)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProductList
