"use client"

import { Gift, Heart, Sparkles } from "lucide-react"
import { ServiceCarousel, type Service } from "@/components/ui/services-card"

// Os ícones são componentes, então ficam aqui (no cliente), não no servidor.
const services: Service[] = [
  {
    number: "001",
    title: "Peças prontas",
    description: "Amigurumis feitos à mão, prontos para levar. Veja as peças e encomende pelo WhatsApp.",
    icon: Gift,
    gradient: "from-sky-100 to-sky-200",
  },
  {
    number: "002",
    title: "Encomenda personalizada",
    description: "Quer uma peça com outra cor, tamanho ou personagem? Peça pelo WhatsApp.",
    icon: Sparkles,
    gradient: "from-rose-100 to-rose-200",
  },
  {
    number: "003",
    title: "Chaveiros e kits",
    description: "Chaveiros e kits pequenos, feitos à mão.",
    icon: Heart,
    gradient: "from-amber-100 to-amber-200",
  },
]

export function Servicos() {
  return (
    <section id="servicos" className="bg-background py-16">
      <div className="mx-auto mb-12 max-w-6xl px-4">
        <h2 className="text-5xl font-bold tracking-tighter">Serviços.</h2>
      </div>
      <ServiceCarousel services={services} />
    </section>
  )
}
