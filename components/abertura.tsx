import { Archivo, Figtree } from "next/font/google"
import Brusha from "@/components/ui/brusha-illustration-studio-hero"

// Fontes do bloco de abertura (títulos largos em Archivo, texto em Figtree)
const archivo = Archivo({ subsets: ["latin"], weight: "variable", axes: ["wdth"], variable: "--font-archivo", display: "swap" })
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" })

// Abertura ilustrada no topo da página inicial. Usa o topo do site (com a conta), não o menu do bloco.
export function Abertura() {
  return (
    <div className={`${archivo.variable} ${figtree.variable} [--altura-topo:65px]`}>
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
    </div>
  )
}
