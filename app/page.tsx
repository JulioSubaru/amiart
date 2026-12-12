import { Suspense } from "react"
import { Vitrine } from "@/components/vitrine"
import { Servicos } from "@/components/servicos"
import { Abertura } from "@/components/abertura"
import { Homenagem } from "@/components/homenagem"
import { buscarProdutos } from "@/lib/produtos"
import { WHATSAPP } from "@/lib/config"

// Dados das peças carregam em streaming (Suspense), sem travar a página
async function VitrineDados() {
  const { produtos, erro } = await buscarProdutos()
  return <Vitrine produtos={produtos} erro={erro} />
}

export default function Home() {
  const whatsapp = WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá! Quero saber mais sobre as peças da Amiart.")}`
    : "#"

  return (
    <main>
      <Abertura />

      <Suspense fallback={<p className="bg-muted px-4 py-16 text-center">Carregando peças…</p>}>
        <VitrineDados />
      </Suspense>

      <Servicos />

      <section id="contato" className="px-5 py-16 text-center">
        <h2 className="text-3xl font-semibold">Encomendas e contato</h2>
        <p className="mt-2">Quer uma peça personalizada? Fale com a gente.</p>
        <a href={whatsapp} className="mt-6 inline-block rounded-full bg-[#25d366] px-6 py-3 font-bold text-white">
          Chamar no WhatsApp
        </a>
      </section>

      <Homenagem />

      <footer className="px-5 py-8 text-center text-sm text-muted-foreground">
        © Amiart ateliê. Todos os direitos reservados.
      </footer>
    </main>
  )
}
