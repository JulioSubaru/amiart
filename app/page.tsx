import { Suspense } from "react"
import { Vitrine } from "@/components/vitrine"
import { Servicos } from "@/components/servicos"
import { Abertura } from "@/components/abertura"
import { Homenagem } from "@/components/homenagem"
import { Dicas } from "@/components/dicas"
import { Colecoes } from "@/components/colecoes"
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

      <Suspense fallback={<p className="px-4 py-16 text-center">Carregando peças…</p>}>
        <VitrineDados />
      </Suspense>

      <Suspense fallback={null}>
        <Colecoes />
      </Suspense>

      <Servicos />

      <Dicas />

      <section id="contato" className="px-5 py-16">
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-white/70 bg-white/70 px-6 py-12 text-center shadow-[0_20px_50px_-30px_rgb(120_80_160/0.35)] backdrop-blur">
        <h2 className="text-3xl font-semibold">Encomendas e contato</h2>
        <p className="mt-2">Quer uma peça personalizada? Fale com a gente.</p>
        <a href={whatsapp} className="mt-6 inline-block rounded-full bg-[#25d366] px-6 py-3 font-bold text-white">
          Chamar no WhatsApp
        </a>
        </div>
      </section>

      <Homenagem />

      <footer className="bg-[oklch(0.975_0.02_60)] px-5 pb-8 text-center text-sm text-muted-foreground">
        © Amiart ateliê. Todos os direitos reservados.
      </footer>
    </main>
  )
}
