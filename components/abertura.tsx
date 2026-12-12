import { Archivo, Figtree } from "next/font/google"
import { AtSign, Scissors } from "lucide-react"
import Brusha from "@/components/ui/brusha-illustration-studio-hero"
import ProfileHoverCard from "@/components/ui/profile-hover-card"
import { INSTAGRAM_BEATRIZ } from "@/lib/equipe"

// Fontes do bloco de abertura (títulos largos em Archivo, texto em Figtree)
const archivo = Archivo({ subsets: ["latin"], weight: "variable", axes: ["wdth"], variable: "--font-archivo", display: "swap" })
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" })

// Abertura ilustrada no topo da página inicial. Usa o topo do site (com a conta), não o menu do bloco.
export function Abertura() {
  return (
    <div className={`${archivo.variable} ${figtree.variable} relative [--altura-topo:65px]`}>
      <Brusha
        hideNav
        brand="Amiart ateliê"
        copy={{
          headline: ["Amigurumis", "feitos à mão"],
          description: [
            "Bichinhos, chaveiros e personagens de crochê,",
            "feitos ponto a ponto no ateliê Amiart",
            "e encomendados do seu jeito pelo WhatsApp.",
          ],
          navCta: { label: "Contato", href: "#contato" },
          primaryCta: { label: "Ver as peças", href: "#pecas" },
          secondaryCta: { label: "Como funciona", href: "#servicos" },
        }}
      />

      {/* Beatriz, responsável pelo ateliê, no canto direito (só em telas largas; no celular ela aparece na homenagem) */}
      <div className="pointer-events-none absolute inset-y-0 right-[4%] hidden items-start pt-[5svh] lg:flex">
        <ProfileHoverCard
          className="pointer-events-auto h-[min(28rem,60svh)] w-[min(19rem,24vw)] bg-card"
          name="Beatriz"
          image="/img/equipe/beatriz.webp"
          imageAlt="Beatriz, responsável pela Amiart"
          description="Faz as peças e cuida das encomendas e dos projetos da Amiart."
          stats={[
            { icon: <Scissors className="h-4 w-4" />, value: "Crochê", label: "feito à mão" },
            { icon: <AtSign className="h-4 w-4" />, value: "ha_bibiis", label: "" },
          ]}
          buttonLabel="Seguir no Instagram"
          buttonHref={INSTAGRAM_BEATRIZ}
        />
      </div>
    </div>
  )
}
