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
  orderHref?: string
  features?: string[]
}

type ProductProps = {
  products: ProductItem[]
  /** Amiart: título, linha de cima e id da seção (padrão: lista da página inicial) */
  title?: string
  eyebrow?: string
  sectionId?: string
  description?: string
}

const brl = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

const ProductList = ({ products, title = "Peças em crochê", eyebrow = "Amiart ateliê", sectionId = "pecas", description }: ProductProps) => {
  return (
    <section className="py-12 sm:py-16" id={sectionId}>
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <p className="text-sm font-semibold text-primary">{eyebrow}</p>
          <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
          {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
          {products.length === 0 && <p className="text-muted-foreground">Nenhuma peça nesta seção ainda.</p>}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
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
              orderHref={product.orderHref}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProductList
