import { Archivo, Figtree } from "next/font/google"
import { AtSign, BadgeCheck } from "lucide-react"
import Brusha from "@/components/ui/brusha-illustration-studio-hero"
import ProfileHoverCard from "@/components/ui/profile-hover-card"
import { INSTAGRAM_BEATRIZ } from "@/lib/equipe"

// Fontes do bloco de abertura (títulos largos em Archivo, texto em Figtree)
const archivo = Archivo({ subsets: ["latin"], weight: "variable", axes: ["wdth"], variable: "--font-archivo", display: "swap" })
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" })

// Cartão compacto da Beatriz (celular e tablet), no meio da abertura
const cartaoBeatriz = (
  <div className="lm-pad-x relative z-10 -mb-12 pt-6 sm:-mb-20 lg:hidden">
    <div className="mx-auto flex max-w-md items-center gap-4 rounded-3xl border border-white/80 bg-white/95 p-3 pr-4 shadow-[0_18px_40px_-24px_rgb(120_80_160/0.55)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/equipe/beatriz.webp" alt="Beatriz, responsável pela Amiart" width={112} height={112} decoding="async"
              className="h-24 w-24 shrink-0 rounded-2xl object-cover object-[center_30%] sm:h-28 sm:w-28" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-lg font-bold leading-tight">
                Beatriz <BadgeCheck className="h-4 w-4 text-primary" aria-label="responsável" />
              </p>
              <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">Faz as peças e cuida das encomendas da Amiart.</p>
              <a href={INSTAGRAM_BEATRIZ} target="_blank" rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-[13px] font-bold text-primary-foreground">
                <AtSign className="h-3.5 w-3.5" /> Seguir no Instagram
              </a>
            </div>
          </div>
  </div>
)

// Abertura ilustrada no topo da página inicial. Usa o topo do site (com a conta), não o menu do bloco.
export function Abertura() {
  return (
    <div className={`${archivo.variable} ${figtree.variable} relative [--altura-topo:65px]`}>
      <Brusha
        hideNav
        slot={cartaoBeatriz}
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
          className="pointer-events-auto h-[min(30rem,64svh)] w-[min(20rem,25vw)] bg-card"
          name="Beatriz"
          image="/img/equipe/beatriz.webp"
          imageAlt="Beatriz, responsável pela Amiart"
          description="Faz as peças e cuida das encomendas da Amiart."
          stats={[
            { icon: <AtSign className="h-4 w-4" />, value: "ha_bibiis", label: "no Instagram" },
          ]}
          buttonLabel="Seguir no Instagram"
          buttonHref={INSTAGRAM_BEATRIZ}
        />
      </div>

    </div>
  )
}
