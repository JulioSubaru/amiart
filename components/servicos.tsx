"use client"

import { Gift, Heart, Palette, Sparkles } from "lucide-react"
import { ServiceCarousel, type Service } from "@/components/ui/services-card"

// Os ícones são componentes, então ficam aqui (no cliente), não no servidor.
const services: Service[] = [
  {
    number: "001",
    title: "Peças prontas",
    description: "Amigurumis feitos à mão, prontos para levar.",
    icon: Gift,
    gradient: "from-sky-100 to-sky-200",
    image: "/img/produtos/12.jpg",
    href: "/colecao/pecas-prontas",
    cta: "Ver peças prontas",
  },
  {
    number: "002",
    title: "Pedido personalizado",
    description: "Outra cor, tamanho ou personagem? A Beatriz faz do seu jeito.",
    icon: Sparkles,
    gradient: "from-rose-100 to-rose-200",
    image: "/img/produtos/1.jpg",
    href: "/encomenda-personalizada",
    cta: "Fazer meu pedido",
  },
  {
    number: "003",
    title: "Chaveiros e kits",
    description: "Chaveiros e kits pequenos, ótimos para presentear.",
    icon: Heart,
    gradient: "from-amber-100 to-amber-200",
    image: "/img/produtos/8.jpg",
    href: "/colecao/chaveiros-e-kits",
    cta: "Ver chaveiros e kits",
  },
  {
    number: "004",
    title: "Temas",
    description: "Halloween, heróis e outras coleções especiais.",
    icon: Palette,
    gradient: "from-violet-100 to-violet-200",
    image: "/img/produtos/4.jpg",
    href: "/#colecoes",
    cta: "Ver os temas",
  },
]

export function Servicos() {
  return (
    <section id="servicos" className="py-16">
      <div className="mx-auto mb-8 max-w-6xl px-4 sm:mb-12">
        <p className="text-sm font-semibold text-primary">Como comprar</p>
        <h2 className="mt-1 text-4xl font-bold sm:text-5xl">Serviços</h2>
      </div>
      <ServiceCarousel services={services} />
    </section>
  )
}
