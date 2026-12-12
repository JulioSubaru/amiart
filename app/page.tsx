import { Suspense } from "react"
import { Vitrine } from "@/components/vitrine"
import { Historia } from "@/components/historia"
import { Servicos } from "@/components/servicos"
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
      <section className="bg-gradient-to-b from-sky-100 to-background px-5 py-20 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold sm:text-5xl">
          Amigurumis feitos à mão, um ponto de cada vez.
        </h1>
        <p className="mt-4 text-lg">Bonecos e bichinhos de crochê feitos com carinho no ateliê Amiart.</p>
        <div className="mt-8 flex justify-center gap-3">
          <a href="#pecas" className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Ver peças</a>
          <a href="/cadastro" className="rounded-full border-2 border-primary px-6 py-3 font-bold">Criar conta</a>
        </div>
      </section>

      <section id="historia">
        <Historia />
      </section>

      <Servicos />

      <Suspense fallback={<p className="bg-muted px-4 py-16 text-center">Carregando peças…</p>}>
        <VitrineDados />
      </Suspense>

      <section id="contato" className="px-5 py-16 text-center">
        <h2 className="text-3xl font-semibold">Encomendas e contato</h2>
        <p className="mt-2">Quer uma peça personalizada? Fale com a gente.</p>
        <a href={whatsapp} className="mt-6 inline-block rounded-full bg-[#25d366] px-6 py-3 font-bold text-white">
          Chamar no WhatsApp
        </a>
      </section>

      <footer className="px-5 py-8 text-center text-sm text-muted-foreground">
        © Amiart ateliê. Todos os direitos reservados.
      </footer>
    </main>
  )
}
